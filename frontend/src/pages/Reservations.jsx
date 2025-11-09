import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { getMyReservations, checkInReservation, cancelReservation } from '../services/api';
import { format, parseISO, isSameDay, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { Monitor, Car, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function Reservations() {
  const [date, setDate] = useState(new Date());
  const [reservations, setReservations] = useState([]);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadReservations();
  }, [date]);

  const loadReservations = async () => {
    const start = startOfMonth(date);
    const end = endOfMonth(date);

    try {
      const response = await getMyReservations(
        start.toISOString(),
        end.toISOString()
      );
      setReservations(response.data);
    } catch (err) {
      setError('Error al cargar reservas');
    }
  };

  const handleCheckIn = async (reservationId) => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await checkInReservation(reservationId);
      setSuccess('Check-in realizado exitosamente');
      await loadReservations();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al hacer check-in');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (reservationId) => {
    if (!confirm('¿Estás seguro de que deseas cancelar esta reserva?')) {
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await cancelReservation(reservationId);
      setSuccess('Reserva cancelada exitosamente');
      await loadReservations();
      setSelectedReservation(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cancelar la reserva');
    } finally {
      setLoading(false);
    }
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const hasReservation = reservations.some(r =>
        isSameDay(parseISO(r.date), date)
      );

      if (hasReservation) {
        const reservation = reservations.find(r => isSameDay(parseISO(r.date), date));
        if (reservation.status === 'confirmed') {
          return 'reservation-tile';
        } else if (reservation.status === 'pending') {
          return 'pending-reservation-tile';
        }
      }
    }
    return null;
  };

  const onDateClick = (value) => {
    const reservation = reservations.find(r =>
      isSameDay(parseISO(r.date), value)
    );
    setSelectedReservation(reservation || null);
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

  const canCheckIn = (reservation) => {
    if (reservation.status !== 'pending') return false;

    const reservationDate = parseISO(reservation.date);
    const today = new Date();

    return isSameDay(reservationDate, today);
  };

  return (
    <Layout>
      <div className="px-4 py-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Mis Reservas</h2>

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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg p-6">
              <Calendar
                onChange={setDate}
                value={date}
                onClickDay={onDateClick}
                tileClassName={tileClassName}
                locale="es-ES"
              />

              <div className="mt-4 flex items-center space-x-4 text-sm">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-100 border-2 border-green-500 rounded mr-2"></div>
                  <span>Confirmada</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-yellow-100 border-2 border-yellow-500 rounded mr-2"></div>
                  <span>Pendiente</span>
                </div>
              </div>
            </div>
          </div>

          {/* Reservation Details */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Detalle de Reserva
              </h3>

              {selectedReservation ? (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center mb-2">
                      {selectedReservation.resource_type === 'desk' ? (
                        <Monitor className="w-5 h-5 mr-2 text-blue-600" />
                      ) : (
                        <Car className="w-5 h-5 mr-2 text-blue-600" />
                      )}
                      <span className="font-medium">
                        {selectedReservation.resource_type === 'desk' ? 'Escritorio' : 'Estacionamiento'} #
                        {selectedReservation.resource?.number}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {format(parseISO(selectedReservation.date), "d 'de' MMMM, yyyy", { locale: es })}
                    </p>
                  </div>

                  <div>
                    <span className="text-sm font-medium text-gray-700">Estado: </span>
                    {getStatusBadge(selectedReservation.status)}
                  </div>

                  {selectedReservation.resource_type === 'desk' && selectedReservation.resource && (
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">
                        Periféricos disponibles
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {selectedReservation.resource.peripherals?.monitors && (
                          <li>• Monitores: {selectedReservation.resource.peripherals.monitors}</li>
                        )}
                        {selectedReservation.resource.peripherals?.keyboard && (
                          <li>• Teclado: {selectedReservation.resource.peripherals.keyboard}</li>
                        )}
                        {selectedReservation.resource.peripherals?.mouse && (
                          <li>• Mouse: {selectedReservation.resource.peripherals.mouse}</li>
                        )}
                        {selectedReservation.resource.peripherals?.other && (
                          <li>• Otros: {selectedReservation.resource.peripherals.other}</li>
                        )}
                      </ul>
                    </div>
                  )}

                  {canCheckIn(selectedReservation) && (
                    <button
                      onClick={() => handleCheckIn(selectedReservation._id)}
                      disabled={loading}
                      className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Hacer Check-in
                    </button>
                  )}

                  {selectedReservation.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(selectedReservation._id)}
                      disabled={loading}
                      className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Cancelar Reserva
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Selecciona una fecha en el calendario para ver los detalles
                </p>
              )}
            </div>

            {/* Upcoming Reservations */}
            <div className="bg-white shadow rounded-lg p-6 mt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Próximas Reservas
              </h3>
              <div className="space-y-3">
                {reservations
                  .filter(r => new Date(r.date) >= new Date() && r.status !== 'cancelled')
                  .slice(0, 5)
                  .map((reservation) => (
                    <div
                      key={reservation._id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                      onClick={() => setSelectedReservation(reservation)}
                    >
                      <div className="flex items-center">
                        {reservation.resource_type === 'desk' ? (
                          <Monitor className="w-4 h-4 mr-2 text-blue-600" />
                        ) : (
                          <Car className="w-4 h-4 mr-2 text-blue-600" />
                        )}
                        <div>
                          <p className="text-sm font-medium">
                            {reservation.resource_type === 'desk' ? 'Escritorio' : 'Estacionamiento'} #
                            {reservation.resource?.number}
                          </p>
                          <p className="text-xs text-gray-500">
                            {format(parseISO(reservation.date), 'd/MM/yyyy')}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(reservation.status)}
                    </div>
                  ))}
                {reservations.filter(r => new Date(r.date) >= new Date() && r.status !== 'cancelled').length === 0 && (
                  <p className="text-sm text-gray-500">No hay próximas reservas</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
