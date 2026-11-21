import { useState, useEffect, useCallback } from 'react';
import { bookingService } from '../services';

/**
 * Custom hook for fetching and managing user bookings.
 */
export const useBookings = (params = {}) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(params.page || 1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await bookingService.getMyBookings({ ...params, page });
      setBookings(data.data.bookings);
      setTotalPages(data.data.totalPages);
      setTotal(data.data.total);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetch(); }, [fetch]);

  const cancel = async (id) => {
    await bookingService.cancelBooking(id);
    fetch();
  };

  return { bookings, loading, error, page, setPage, totalPages, total, refetch: fetch, cancel };
};

export default useBookings;
