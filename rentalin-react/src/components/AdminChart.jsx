import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AdminChart() {
    // Data Dummy untuk simulasi grafik bulanan
    const data = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul'],
        datasets: [
            {
                label: 'Pendapatan (Juta Rupiah)',
                data: [12, 19, 15, 25, 22, 30, 45], // Nanti bisa diganti data real
                borderColor: 'rgb(59, 130, 246)', // Biru
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                tension: 0.4, // Garis melengkung halus
                fill: true,
                pointBackgroundColor: 'white',
                pointBorderWidth: 2,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                display: false, // Sembunyikan legenda biar bersih
            },
            title: {
                display: false,
            },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: 'rgba(255,255,255,0.7)' }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.1)' },
                ticks: { color: 'rgba(255,255,255,0.7)' }
            }
        }
    };

    return <Line options={options} data={data} />;
}