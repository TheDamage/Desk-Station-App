import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import {
  getDesks,
  getParkings,
  createDesk,
  updateDesk,
  deleteDesk,
  createParking,
  updateParking,
  deleteParking,
  getAllReservations,
} from '../services/api';
import { Monitor, Car, Plus, Edit2, Trash2, Calendar } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function Admin() {
  const [activeTab, setActiveTab] = useState('desks');
  const [desks, setDesks] = useState([]);
  const [parkings, setParkings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    number: '',
    description: '',
    monitors: '',
    keyboard: '',
    mouse: '',
    other: '',
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      if (activeTab === 'desks') {
        const response = await getDesks();
        setDesks(response.data);
      } else if (activeTab === 'parkings') {
        const response = await getParkings();
        setParkings(response.data);
      } else if (activeTab === 'reservations') {
        const response = await getAllReservations();
        setReservations(response.data);
      }
    } catch (err) {
      setError('Error al cargar datos');
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      if (activeTab === 'desks') {
        setFormData({
          number: item.number,
          description: item.description || '',
          monitors: item.peripherals?.monitors || '',
          keyboard: item.peripherals?.keyboard || '',
          mouse: item.peripherals?.mouse || '',
          other: item.peripherals?.other || '',
        });
      } else {
        setFormData({
          number: item.number,
          description: item.description || '',
          monitors: '',
          keyboard: '',
          mouse: '',
          other: '',
        });
      }
    } else {
      setEditingItem(null);
      setFormData({
        number: '',
        description: '',
        monitors: '',
        keyboard: '',
        mouse: '',
        other: '',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({
      number: '',
      description: '',
      monitors: '',
      keyboard: '',
      mouse: '',
      other: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (activeTab === 'desks') {
        const peripherals = {
          monitors: formData.monitors,
          keyboard: formData.keyboard,
          mouse: formData.mouse,
          other: formData.other,
        };

        if (editingItem) {
          await updateDesk(editingItem._id, {
            number: formData.number,
            description: formData.description,
            peripherals,
          });
          setSuccess('Escritorio actualizado exitosamente');
        } else {
          await createDesk(formData.number, formData.description, peripherals);
          setSuccess('Escritorio creado exitosamente');
        }
      } else if (activeTab === 'parkings') {
        if (editingItem) {
          await updateParking(editingItem._id, {
            number: formData.number,
            description: formData.description,
          });
          setSuccess('Estacionamiento actualizado exitosamente');
        } else {
          await createParking(formData.number, formData.description);
          setSuccess('Estacionamiento creado exitosamente');
        }
      }

      handleCloseModal();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este elemento?')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      if (activeTab === 'desks') {
        await deleteDesk(id);
        setSuccess('Escritorio eliminado exitosamente');
      } else if (activeTab === 'parkings') {
        await deleteParking(id);
        setSuccess('Estacionamiento eliminado exitosamente');
      }

      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pendiente' },
      confirmed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Confirmada' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelada' },
      expired: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Expirada' },
    };

    const badge = badges[status] || badges.pending;

    return (
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  return (
    <Layout>
      <div className="px-4 py-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Panel de Administración</h2>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-800">{error}</div>
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-md bg-green-50 p-4">
            <div className="text-sm text-green-800">{success}</div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('desks')}
              className={`${
                activeTab === 'desks'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <Monitor className="w-5 h-5 mr-2" />
              Escritorios
            </button>
            <button
              onClick={() => setActiveTab('parkings')}
              className={`${
                activeTab === 'parkings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <Car className="w-5 h-5 mr-2" />
              Estacionamientos
            </button>
            <button
              onClick={() => setActiveTab('reservations')}
              className={`${
                activeTab === 'reservations'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <Calendar className="w-5 h-5 mr-2" />
              Reservas
            </button>
          </nav>
        </div>

        {/* Content */}
        {activeTab !== 'reservations' && (
          <div className="mb-4">
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar {activeTab === 'desks' ? 'Escritorio' : 'Estacionamiento'}
            </button>
          </div>
        )}

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {activeTab === 'desks' &&
              desks.map((desk) => (
                <li key={desk._id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <Monitor className="w-5 h-5 mr-3 text-blue-600" />
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">
                            Escritorio #{desk.number}
                          </h3>
                          {desk.description && (
                            <p className="text-sm text-gray-600">{desk.description}</p>
                          )}
                          {desk.peripherals && (
                            <div className="mt-2 text-sm text-gray-500">
                              {desk.peripherals.monitors && (
                                <span className="mr-4">• Monitores: {desk.peripherals.monitors}</span>
                              )}
                              {desk.peripherals.keyboard && (
                                <span className="mr-4">• Teclado: {desk.peripherals.keyboard}</span>
                              )}
                              {desk.peripherals.mouse && (
                                <span className="mr-4">• Mouse: {desk.peripherals.mouse}</span>
                              )}
                              {desk.peripherals.other && (
                                <span>• Otros: {desk.peripherals.other}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleOpenModal(desk)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(desk._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}

            {activeTab === 'parkings' &&
              parkings.map((parking) => (
                <li key={parking._id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <Car className="w-5 h-5 mr-3 text-blue-600" />
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">
                            Estacionamiento #{parking.number}
                          </h3>
                          {parking.description && (
                            <p className="text-sm text-gray-600">{parking.description}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleOpenModal(parking)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(parking._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}

            {activeTab === 'reservations' &&
              reservations.map((reservation) => (
                <li key={reservation._id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        {reservation.resource_type === 'desk' ? (
                          <Monitor className="w-5 h-5 mr-3 text-blue-600" />
                        ) : (
                          <Car className="w-5 h-5 mr-3 text-blue-600" />
                        )}
                        <div>
                          <h3 className="text-base font-medium text-gray-900">
                            {reservation.resource_type === 'desk' ? 'Escritorio' : 'Estacionamiento'} #
                            {reservation.resource?.number}
                          </h3>
                          <p className="text-sm text-gray-600">
                            Usuario: {reservation.user?.name} ({reservation.user?.email})
                          </p>
                          <p className="text-sm text-gray-600">
                            Fecha: {format(parseISO(reservation.date), 'dd/MM/yyyy')}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div>{getStatusBadge(reservation.status)}</div>
                  </div>
                </li>
              ))}
          </ul>

          {activeTab === 'desks' && desks.length === 0 && (
            <div className="px-6 py-4 text-center text-gray-500">
              No hay escritorios registrados
            </div>
          )}

          {activeTab === 'parkings' && parkings.length === 0 && (
            <div className="px-6 py-4 text-center text-gray-500">
              No hay estacionamientos registrados
            </div>
          )}

          {activeTab === 'reservations' && reservations.length === 0 && (
            <div className="px-6 py-4 text-center text-gray-500">
              No hay reservas registradas
            </div>
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed z-10 inset-0 overflow-y-auto">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>

              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <form onSubmit={handleSubmit}>
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      {editingItem ? 'Editar' : 'Agregar'}{' '}
                      {activeTab === 'desks' ? 'Escritorio' : 'Estacionamiento'}
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Número *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.number}
                          onChange={(e) =>
                            setFormData({ ...formData, number: e.target.value })
                          }
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Descripción
                        </label>
                        <input
                          type="text"
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({ ...formData, description: e.target.value })
                          }
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                      </div>

                      {activeTab === 'desks' && (
                        <>
                          <div className="border-t pt-4">
                            <h4 className="text-sm font-medium text-gray-900 mb-3">
                              Periféricos
                            </h4>

                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-gray-700">
                                  Monitores
                                </label>
                                <input
                                  type="text"
                                  value={formData.monitors}
                                  onChange={(e) =>
                                    setFormData({ ...formData, monitors: e.target.value })
                                  }
                                  placeholder="Ej: 2"
                                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700">
                                  Teclado
                                </label>
                                <input
                                  type="text"
                                  value={formData.keyboard}
                                  onChange={(e) =>
                                    setFormData({ ...formData, keyboard: e.target.value })
                                  }
                                  placeholder="Ej: Inalámbrico"
                                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700">
                                  Mouse
                                </label>
                                <input
                                  type="text"
                                  value={formData.mouse}
                                  onChange={(e) =>
                                    setFormData({ ...formData, mouse: e.target.value })
                                  }
                                  placeholder="Ej: Inalámbrico"
                                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700">
                                  Otros
                                </label>
                                <input
                                  type="text"
                                  value={formData.other}
                                  onChange={(e) =>
                                    setFormData({ ...formData, other: e.target.value })
                                  }
                                  placeholder="Ej: USB-C dock, audífonos"
                                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:bg-gray-400"
                    >
                      {loading ? 'Guardando...' : 'Guardar'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
