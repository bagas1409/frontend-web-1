import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { bookingService } from '../services/booking.service';
import { RUANGAN_LIST, JAM_LIST } from '../utils/constants';
import { Calendar, Clock, DoorOpen, LogOut, User, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
    const [tanggal, setTanggal] = useState('');
    const [ruang, setRuang] = useState('');
    const [jam, setJam] = useState('');
    const [availability, setAvailability] = useState(null);
    const [myBookings, setMyBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Set tanggal minimal hari ini
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        loadMyBookings();
    }, []);

    useEffect(() => {
        if (tanggal) {
            loadAvailability();
        }
    }, [tanggal]);

    const loadAvailability = async () => {
        try {
            const result = await bookingService.checkAvailability(tanggal);
            setAvailability(result.data.availability);
        } catch (err) {
            console.error('Gagal memuat ketersediaan:', err);
        }
    };

    const loadMyBookings = async () => {
        try {
            const result = await bookingService.getMyBookings();
            setMyBookings(result.data.bookings);
        } catch (err) {
            console.error('Gagal memuat booking:', err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const result = await bookingService.createBooking(ruang, tanggal, jam);
            if (result.success) {
                toast.success('Booking berhasil dibuat! 🎉', {
                    duration: 3000,
                    position: 'top-center',
                });
                setRuang('');
                setJam('');
                loadAvailability();
                loadMyBookings();
            }
        } catch (err) {
            if (err.response?.status === 409) {
                toast.error(err.response.data.message, {
                    duration: 5000,
                    position: 'top-center',
                });
            } else {
                toast.error('Gagal membuat booking. Silakan coba lagi.', {
                    duration: 4000,
                    position: 'top-center',
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, ruangName) => {
        // Modern confirmation using toast
        toast((t) => (
            <div className="flex flex-col gap-3">
                <p className="font-semibold">Hapus booking {ruangName}?</p>
                <div className="flex gap-2">
                    <button
                        onClick={async () => {
                            toast.dismiss(t.id);
                            try {
                                await bookingService.deleteBooking(id);
                                toast.success('Booking berhasil dihapus!', {
                                    duration: 3000,
                                    position: 'top-center',
                                });
                                loadMyBookings();
                                if (tanggal) loadAvailability();
                            } catch (err) {
                                toast.error('Gagal menghapus booking.', {
                                    duration: 4000,
                                    position: 'top-center',
                                });
                            }
                        }}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition"
                    >
                        Ya, Hapus
                    </button>
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-sm font-medium transition"
                    >
                        Batal
                    </button>
                </div>
            </div>
        ), {
            duration: 5000,
            position: 'top-center',
        });
    };

    const isSlotAvailable = (selectedRuang, selectedJam) => {
        if (!availability || !availability[selectedRuang]) return true;
        const slot = availability[selectedRuang].find((s) => s.jam === selectedJam);
        return slot ? slot.available : true;
    };

    const handleLogout = () => {
        logout();
        toast.success('Logout berhasil. Sampai jumpa! 👋', {
            duration: 2000,
            position: 'top-center',
        });
        setTimeout(() => navigate('/login'), 500);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Calendar className="w-7 h-7 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Booking Kelas
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-gray-700 bg-gray-100 px-4 py-2 rounded-xl">
                            <User className="w-5 h-5 text-blue-600" />
                            <span className="font-semibold">{user?.name}</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Booking Form */}
                    <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20 transform transition-all duration-300 hover:shadow-3xl">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                                <Plus className="w-7 h-7 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Buat Booking Baru
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    <Calendar className="w-4 h-4 inline mr-2" />
                                    Tanggal
                                </label>
                                <input
                                    type="date"
                                    value={tanggal}
                                    onChange={(e) => setTanggal(e.target.value)}
                                    min={today}
                                    className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm hover:border-gray-300"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    <DoorOpen className="w-4 h-4 inline mr-2" />
                                    Ruangan
                                </label>
                                <select
                                    value={ruang}
                                    onChange={(e) => setRuang(e.target.value)}
                                    className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm hover:border-gray-300"
                                    required
                                >
                                    <option value="">Pilih Ruangan</option>
                                    {RUANGAN_LIST.map((r) => (
                                        <option key={r} value={r}>
                                            {r}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    <Clock className="w-4 h-4 inline mr-2" />
                                    Jam
                                </label>
                                <select
                                    value={jam}
                                    onChange={(e) => setJam(e.target.value)}
                                    disabled={!ruang || !tanggal}
                                    className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm hover:border-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                    required
                                >
                                    <option value="">Pilih Jam</option>
                                    {JAM_LIST.map((j) => {
                                        const available = isSlotAvailable(ruang, j);
                                        return (
                                            <option key={j} value={j} disabled={!available}>
                                                {j} {!available ? '(Tidak Tersedia)' : ''}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Memproses...
                                    </span>
                                ) : (
                                    'Booking Sekarang'
                                )}
                            </button>
                        </form>
                    </div>

                    {/* My Bookings */}
                    <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20">
                        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-6">
                            Booking Saya
                        </h2>

                        {myBookings.length === 0 ? (
                            <div className="text-center py-16 text-gray-500">
                                <Calendar className="w-20 h-20 mx-auto mb-4 opacity-30" />
                                <p className="text-lg font-medium">Belum ada booking</p>
                                <p className="text-sm mt-2">Buat booking pertama Anda di sebelah kiri</p>
                            </div>
                        ) : (
                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                                {myBookings.map((booking) => (
                                    <div
                                        key={booking._id}
                                        className="border-2 border-gray-200 rounded-2xl p-5 hover:shadow-lg transition-all duration-200 bg-white/50 backdrop-blur-sm hover:border-blue-300"
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-900">{booking.ruang}</h3>
                                                <p className="text-sm text-gray-600">{booking.namaPeminjam}</p>
                                            </div>
                                            <button
                                                onClick={() => handleDelete(booking._id, booking.ruang)}
                                                className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-xl transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                Hapus
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-gray-700">
                                            <div className="flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-lg">
                                                <Calendar className="w-4 h-4 text-blue-600" />
                                                <span className="font-medium">{booking.tanggal}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 bg-indigo-50 px-3 py-1.5 rounded-lg">
                                                <Clock className="w-4 h-4 text-indigo-600" />
                                                <span className="font-medium">{booking.jam}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
