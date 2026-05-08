import React from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAppContext } from '../context/AppContext';
import { RefreshCw, Navigation, Globe, Users, Zap } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

// Custom ISS Marker
const issIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/1043/1043431.png',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const ISSSection = () => {
  const { issData, isIssLoading, updateISS } = useAppContext();

  const chartData = {
    labels: issData.speedHistory.map(s => s.time),
    datasets: [
      {
        label: 'Speed (km/h)',
        data: issData.speedHistory.map(s => s.speed),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: { min: 27000, max: 28500 },
    },
  };

  if (isIssLoading && issData.latitude === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <section id="iss" className="space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight">ISS Live Tracking</h2>
        <button
          onClick={updateISS}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Location
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Section */}
        <div className="lg:col-span-2 h-[500px] relative">
          <MapContainer
            center={[issData.latitude, issData.longitude]}
            zoom={3}
            scrollWheelZoom={false}
            className="w-full h-full rounded-xl"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Trajectory Path */}
            <Polyline 
              positions={issData.history.map(p => [p.lat, p.lng])} 
              color="#3b82f6" 
              weight={3} 
              dashArray="5, 10"
            />

            <Marker position={[issData.latitude, issData.longitude]} icon={issIcon}>
              <Tooltip permanent direction="top" offset={[0, -20]}>
                ISS Location
              </Tooltip>
            </Marker>
          </MapContainer>
        </div>

        {/* Info Cards Section */}
        <div className="space-y-6">
          <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Navigation className="w-5 h-5 text-primary" /> Current Position
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase">Latitude</p>
                <p className="text-lg font-mono">{issData.latitude.toFixed(4)}°</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Longitude</p>
                <p className="text-lg font-mono">{issData.longitude.toFixed(4)}°</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase">Nearest Place</p>
              <p className="text-sm font-medium">{issData.place}</p>
            </div>
          </div>

          <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" /> Real-Time Speed
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{Math.round(issData.speed).toLocaleString()}</span>
              <span className="text-muted-foreground">km/h</span>
            </div>
            <div className="h-32">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>

          <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" /> People in Space
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{issData.peopleCount}</span>
              <span className="text-muted-foreground">Astronauts</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {issData.peopleNames.map(name => (
                <span key={name} className="px-2 py-1 bg-muted rounded text-xs">
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ISSSection;
