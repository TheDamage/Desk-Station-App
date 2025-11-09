import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getDesks, getParkings, createReservation, getAvailableResources } from '../services/api';
import { Monitor, Car, Calendar } from 'lucide-react';

export default function Home() {
  const [resourceType, setResourceType] = useState('desk');
  const [resources, setResources] = useState([]);
  const [availableResources, setAvailableResources] = useState([]);
  const [selectedResource, setSelectedResource] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadResources();
  }, [resourceType]);

  useEffect(() => {
    if (selectedDate) {
      loadAvailableResources();
    }
  }, [selectedDate, resourceType]);

  const loadResources = async () => {
    try {
      const response = resourceType === 'desk' ? await getDesks() : await getParkings();
      setResources(response.data);
    } catch (err) {
      setError('Error al cargar recursos');
    }
  };

  const loadAvailableResources = async () => {
    try {
      const response = await getAvailableResources(resourceType, selectedDate);
      setAvailableResources(response.data);
    } catch (err) {
      console.error('Error loading available resources:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await createReservation(resourceType, selectedResource, selectedDate);
      setSuccess('Reserva creada exitosamente');
      setSelectedResource('');
      setSelectedDate('');
      setTimeout(() => {
        navigate('/reservations');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear la reserva');
    } finally {
      setLoading(false);
    }
  };

  const isResourceAvailable = (resourceId) => {
    return availableResources.some(r => r._id === resourceId);
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <Layout>
      <div className="px-4 py-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Nueva Reserva</h2>

        <div className="bg-white shadow sm:rounded-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Resource Type Selection */}
            <div>
              <label className="text-base font-medium text-gray-900">
                Tipo de Recurso
              </label>
              <p className="text-sm leading-5 text-gray-500">
                Selecciona qué deseas reservar
              </p>
              <div className="mt-4 space-y-4">
                <div className="flex items-center">
                  <input
                    id="desk"
                    name="resource_type"
                    type="radio"
                    value="desk"
                    checked={resourceType === 'desk'}
                    onChange={(e) => setResourceType(e.target.value)}
                    className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <label htmlFor="desk" className="ml-3 flex items-center">
                    <Monitor className="w-5 h-5 mr-2 text-blue-600" />
                    <span className="block text-sm font-medium text-gray-700">
                      Escritorio
                    </span>
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    id="parking"
                    name="resource_type"
                    type="radio"
                    value="parking"
                    checked={resourceType === 'parking'}
                    onChange={(e) => setResourceType(e.target.value)}
                    className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <label htmlFor="parking" className="ml-3 flex items-center">
                    <Car className="w-5 h-5 mr-2 text-blue-600" />
                    <span className="block text-sm font-medium text-gray-700">
                      Estacionamiento
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Date Selection */}
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                Fecha
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  id="date"
                  required
                  min={getMinDate()}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="pl-10 block w-full shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border-gray-300 rounded-md"
                />
              </div>
            </div>

            {/* Resource Selection */}
            <div>
              <label htmlFor="resource" className="block text-sm font-medium text-gray-700">
                {resourceType === 'desk' ? 'Escritorio' : 'Estacionamiento'}
              </label>
              <select
                id="resource"
                required
                value={selectedResource}
                onChange={(e) => setSelectedResource(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                disabled={!selectedDate}
              >
                <option value="">Seleccionar...</option>
                {resources.map((resource) => {
                  const available = !selectedDate || isResourceAvailable(resource._id);
                  return (
                    <option
                      key={resource._id}
                      value={resource._id}
                      disabled={!available}
                    >
                      {resourceType === 'desk' ? 'Escritorio' : 'Estacionamiento'} #{resource.number}
                      {resource.description && ` - ${resource.description}`}
                      {!available && ' (No disponible)'}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Selected Desk Details */}
            {resourceType === 'desk' && selectedResource && (
              <div className="bg-blue-50 p-4 rounded-md">
                <h4 className="text-sm font-medium text-blue-900 mb-2">
                  Detalles del Escritorio
                </h4>
                {(() => {
                  const desk = resources.find(r => r._id === selectedResource);
                  if (!desk) return null;
                  return (
                    <div className="text-sm text-blue-700">
                      <p className="mb-1"><strong>Número:</strong> {desk.number}</p>
                      {desk.description && (
                        <p className="mb-1"><strong>Descripción:</strong> {desk.description}</p>
                      )}
                      {desk.peripherals && (
                        <div>
                          <strong>Periféricos:</strong>
                          <ul className="list-disc list-inside ml-2 mt-1">
                            {desk.peripherals.monitors && (
                              <li>Monitores: {desk.peripherals.monitors}</li>
                            )}
                            {desk.peripherals.keyboard && (
                              <li>Teclado: {desk.peripherals.keyboard}</li>
                            )}
                            {desk.peripherals.mouse && (
                              <li>Mouse: {desk.peripherals.mouse}</li>
                            )}
                            {desk.peripherals.other && (
                              <li>Otros: {desk.peripherals.other}</li>
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <div className="text-sm text-red-800">{error}</div>
              </div>
            )}

            {success && (
              <div className="rounded-md bg-green-50 p-4">
                <div className="text-sm text-green-800">{success}</div>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400"
              >
                {loading ? 'Creando...' : 'Crear Reserva'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
