import api from '../api/axios';

export const bookingService = {
    // Get all bookings (with optional filter)
    async getBookings(tanggal, ruang) {
        const params = new URLSearchParams();
        if (tanggal) params.append('tanggal', tanggal);
        if (ruang) params.append('ruang', ruang);

        const response = await api.get(`/bookings?${params.toString()}`);
        return response.data;
    },

    // Get my bookings only
    async getMyBookings() {
        const response = await api.get('/bookings/my');
        return response.data;
    },

    // Check availability
    async checkAvailability(tanggal, ruang) {
        const params = new URLSearchParams({ tanggal });
        if (ruang) params.append('ruang', ruang);

        const response = await api.get(`/bookings/availability?${params.toString()}`);
        return response.data;
    },

    // Create new booking
    async createBooking(ruang, tanggal, jam, namaPeminjam) {
        const response = await api.post('/bookings', {
            ruang,
            tanggal,
            jam,
            ...(namaPeminjam && { namaPeminjam }),
        });
        return response.data;
    },

    // Delete booking
    async deleteBooking(id) {
        const response = await api.delete(`/bookings/${id}`);
        return response.data;
    },
};
