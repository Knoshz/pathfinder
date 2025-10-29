import { useRef, useEffect, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import './App.css';
import Modal from './components/modal';
import { Route } from 'lucide-react';
import { ToastContainer, toast, Bounce } from "react-toastify";

const App = () => {
  const mapRef = useRef();
  const mapContainerRef = useRef();

  const [destinations, setDestinations] = useState([]);

  useEffect(() => {
    mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN;
    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      center: [-52.0986, -32.0332], // starting position [lng, lat]
      style: 'mapbox://styles/mapbox/streets-v11', // style URL
      zoom: 12
    });

    const errorLocation = () => {
      console.log("Não foi possível obter a localização.");
    }
  
    const successLocation = (position) => {
      const userCoords = [position.coords.longitude, position.coords.latitude];

      new mapboxgl.Marker({ color: "blue" })
      .setLngLat(userCoords)
      .setPopup(new mapboxgl.Popup().setText("Você está aqui"))
      .addTo(mapRef.current);

      mapRef.current.setCenter(userCoords);

      setDestinations((prev) => [
        { nome: "Minha localização", coords: userCoords },
        ...prev.filter((d) => d.nome !== "Minha localização"), // evita duplicar
      ]);
    };

    // Pega sua localização atual
    navigator.geolocation.getCurrentPosition(successLocation, errorLocation, {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    });

    return () => mapRef.current.remove();
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    // Remove marcadores antigos antes de adicionar novos
    const markerElements = [];

    destinations.forEach((destino, index) => {
      const color = index === 0 ? "blue" : "red";

      const marker = new mapboxgl.Marker({ color })
        .setLngLat(destino.coords)
        .setPopup(new mapboxgl.Popup().setText(destino.nome))
        .addTo(mapRef.current);

      markerElements.push(marker);
    });

    return () => markerElements.forEach((m) => m.remove());
  }, [destinations]);

  const calcularRota = async () => {
  if (destinations.length < 2) {
    toast.warn('Ops! Você precisa cadastrar pelo menos 2 destinos.', {
      position: "top-center",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "light",
      transition: Bounce,
    });
    return;
  }

  // Cria a string de coordenadas pro Mapbox
  const coordsStr = destinations
    .map(dest => `${dest.coords[0]},${dest.coords[1]}`)
    .join(';');

  try {
    const response = await fetch(
      `https://api.mapbox.com/optimized-trips/v1/mapbox/driving/${coordsStr}?geometries=geojson&overview=full&access_token=${process.env.REACT_APP_MAPBOX_TOKEN}`
    );
    const data = await response.json();

    // Checa se veio alguma rota
    if (!data.trips || data.trips.length === 0) {
      console.error("Não foi possível calcular a rota otimizada", data);
      return;
    }

    const route = data.trips[0].geometry;

    // Adiciona ou atualiza a rota no mapa
    if (mapRef.current.getSource("rota")) {
      mapRef.current.getSource("rota").setData(route);
    } else {
      mapRef.current.addSource("rota", {
        type: "geojson",
        data: route,
      });
      mapRef.current.addLayer({
        id: "rota",
        type: "line",
        source: "rota",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#007cbf", "line-width": 5 },
      });
    }

    // Opcional: ordem dos destinos
    console.log("Ordem otimizada:", data.waypoints.map(wp => wp.name));
  } catch (err) {
    console.error("Erro ao chamar a Optimization API:", err);
  }
};

  return (
    <div className='relative w-full h-screen'>
      <ToastContainer />
      <div id='map-container' ref={mapContainerRef}/>
      <div className='absolute top-4 left-4 flex gap-4'> 
        <Modal setDestinations={setDestinations}/>
        <button 
          className="flex items-center gap-2 text-white bg-red-700 hover:bg-red-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center" 
          type="button"
          onClick={() => calcularRota()}>
            <Route />
            Calcular
        </button>
      </div>
    </div>
  );
}

export default App;
