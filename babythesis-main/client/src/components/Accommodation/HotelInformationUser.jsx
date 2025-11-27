import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet Icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const HotelInformationUser = () => {
  const { hotelId } = useParams();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        const res = await axios.get(`http://localhost:4000/EditHotels/${hotelId}`);
        setHotel(res.data);
      } catch (error) {
        console.error("Error fetching hotel:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHotel();
  }, [hotelId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-300 border-t-gray-900 mx-auto"></div>
          <p className="mt-6 text-gray-600 font-medium">Loading hotel details...</p>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-white pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🏨</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Hotel Not Found</h1>
          <p className="text-gray-600 mb-6">The hotel you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  // Image Handling
  const otherImages = hotel.others ? (typeof hotel.others === "string" ? hotel.others.split(",") : hotel.others) : [];
  const allImages = [hotel.frontdisplay, hotel.room, ...otherImages].filter(Boolean);

  return (
    <div className="min-h-screen bg-white pt-16">
      <div className="max-w-[1760px] mx-auto px-6 sm:px-8 py-10">
        {/* Image Gallery */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 h-[400px] lg:h-[600px] mb-12 rounded-2xl overflow-hidden">
          {/* Featured Image */}
          <div className="col-span-2 row-span-2 relative group">
            {allImages[0] ? (
              <img src={allImages[0]} alt={hotel.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center text-6xl">🏨</div>
            )}
          </div>

          {/* Other Images */}
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="relative group overflow-hidden">
              {allImages[i] ? (
                <img src={allImages[i]} alt={`${hotel.name} ${i+1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-2xl">📷</div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section */}
          <div className="lg:col-span-2">
            <h1 className="text-3xl font-semibold text-gray-900 mb-2">{hotel.name}</h1>
            <p className="text-gray-600 text-lg mb-4">{hotel.location}</p>

            <hr className="border-gray-200 my-8" />

            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About this property</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{hotel.description || "No description provided."}</p>
            </div>

            <hr className="border-gray-200 my-8" />

            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Location</h2>
              {hotel.latitude && hotel.longitude ? (
                <div className="rounded-xl overflow-hidden border border-gray-200 h-[400px]">
                  <MapContainer
                    center={[hotel.latitude, hotel.longitude]}
                    zoom={13}
                    style={{ height: "100%", width: "100%" }}
                    scrollWheelZoom
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={[hotel.latitude, hotel.longitude]}>
                      <Popup>
                        <strong>{hotel.name}</strong><br />{hotel.location}
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
              ) : (
                <div className="bg-gray-100 rounded-xl h-[400px] flex items-center justify-center border border-gray-200 text-gray-500">
                  Map coordinates not available
                </div>
              )}
            </div>
          </div>

          {/* Right Section */}
<div>
  <div className="sticky top-24 border border-gray-300 rounded-2xl p-6 shadow-lg space-y-4">
    {/* Price */}
    <div className="mb-6">
      <div className="flex items-baseline gap-2 mb-4">
        <span className="text-3xl font-semibold text-gray-900">
          ₱{parseInt(hotel.price).toLocaleString()}
        </span>
        <span className="text-gray-600">night</span>
      </div>
    </div>

    {/* Instant Booking & Cancel */}
    <div className="space-y-3 text-sm text-gray-600">
      <div className="flex items-center">
        <span className="mr-3">⚡</span> Instant booking
      </div>
      <div className="flex items-center">
        <span className="mr-3">🛡️</span> Cancel anytime
      </div>
    </div>

    {/* Contact Info */}
    <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-gray-700">
      <div className="flex items-center">
        <span className="mr-3">📧</span>
        <span>{hotel.contact_email || "Not provided"}</span>
      </div>
      <div className="flex items-center">
        <span className="mr-3">📞</span>
        <span>{hotel.contact_phone || "Not provided"}</span>
      </div>
    </div>
  </div>
</div>


        </div>

      </div>
    </div>
  );
};

export default HotelInformationUser;
