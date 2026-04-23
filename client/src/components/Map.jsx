import { useEffect, useState, useCallback } from "react";
import Map, { Marker, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin, Plus, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { fetchPins, createPin } from "../api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { HexColorPicker } from "react-colorful";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

const MyMap = () => {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [pins, setPins] = useState([]);
  const [selectedPin, setSelectedPin] = useState(null);
  const [newPin, setNewPin] = useState(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  // Form state for new pin
  const [formData, setFormData] = useState({
    description: "",
    color: "#FF0000",
    difficulty: "Easy",
    length: "",
    time: "",
  });

  const loadPins = async () => {
    try {
      const result = await fetchPins();
      setPins(result.data || []);
    } catch (err) {
      console.error("Error fetching pins:", err);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load pins",
      });
    }
  };

  useEffect(() => {
    loadPins();
  }, []);

  const onMapClick = useCallback(
    (e) => {
      if (!isAuthenticated) {
        toast({
          variant: "destructive",
          title: "Authentication required",
          description: "Please sign in to add pins",
        });
        return;
      }

      setNewPin({
        longitude: e.lngLat.lng,
        latitude: e.lngLat.lat,
      });
      setIsAddDialogOpen(true);
    },
    [isAuthenticated, toast],
  );

  const handleCreatePin = async () => {
    if (!newPin) return;

    // Validation
    if (!formData.description || !formData.length || !formData.time) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fill in all required fields",
      });
      return;
    }

    const pinData = {
      description: formData.description,
      color: formData.color,
      location: `${newPin.latitude},${newPin.longitude}`,
      difficulty: formData.difficulty,
      length: parseFloat(formData.length),
      time: parseFloat(formData.time),
    };

    try {
      const result = await createPin(pinData);
      if (result.status === "SUCCESS") {
        toast({
          title: "Success",
          description: "Pin added successfully!",
        });
        setPins([...pins, result.data]);
        setIsAddDialogOpen(false);
        setNewPin(null);
        setFormData({
          description: "",
          color: "#FF0000",
          difficulty: "Easy",
          length: "",
          time: "",
        });
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message || "Failed to create pin",
      });
    }
  };

  if (!MAPBOX_TOKEN) {
    return (
      <div className="h-[600px] bg-slate-100 rounded-lg flex items-center justify-center">
        <p className="text-slate-500">Map requires a Mapbox token</p>
      </div>
    );
  }

  return (
    <div className="relative h-[600px] w-full rounded-lg overflow-hidden border">
      <Map
        mapboxAccessToken={MAPBOX_TOKEN}
        initialViewState={{
          longitude: -122.4194,
          latitude: 37.7749,
          zoom: 10,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/outdoors-v12"
        onClick={onMapClick}
      >
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            longitude={pin.longitude}
            latitude={pin.latitude}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedPin(pin);
            }}
          >
            <div
              className="w-6 h-6 rounded-full border-2 border-white cursor-pointer hover:scale-110 transition-transform"
              style={{ backgroundColor: pin.color }}
            />
          </Marker>
        ))}

        {selectedPin && (
          <Popup
            longitude={selectedPin.longitude}
            latitude={selectedPin.latitude}
            onClose={() => setSelectedPin(null)}
            closeButton={true}
            closeOnClick={false}
            anchor="top"
            className="z-50"
          >
            <div className="p-2 max-w-xs">
              <h3 className="font-bold text-sm mb-1">
                {selectedPin.description}
              </h3>
              <div className="text-xs text-slate-600 space-y-1">
                <p>
                  <span className="font-medium">Difficulty:</span>{" "}
                  {selectedPin.difficulty}
                </p>
                <p>
                  <span className="font-medium">Length:</span>{" "}
                  {selectedPin.length} km
                </p>
                <p>
                  <span className="font-medium">Time:</span> {selectedPin.time}{" "}
                  h
                </p>
                <p>
                  <span className="font-medium">By:</span>{" "}
                  {selectedPin.user_name || "Unknown"}
                </p>
              </div>
            </div>
          </Popup>
        )}
      </Map>

      {/* Add Pin Dialog */}
      {newPin && (
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Add Trail Pin
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Input
                  id="description"
                  placeholder="e.g., Scenic overlook with water source"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select
                    value={formData.difficulty}
                    onValueChange={(val) =>
                      setFormData({ ...formData, difficulty: val })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Moderate">Moderate</SelectItem>
                      <SelectItem value="Difficult">Difficult</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="length">Length (km) *</Label>
                  <Input
                    id="length"
                    type="number"
                    step="0.1"
                    placeholder="5.0"
                    value={formData.length}
                    onChange={(e) =>
                      setFormData({ ...formData, length: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="time">Time (hours) *</Label>
                <Input
                  id="time"
                  type="number"
                  step="0.5"
                  placeholder="2.5"
                  value={formData.time}
                  onChange={(e) =>
                    setFormData({ ...formData, time: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Pin Color</Label>
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded border shadow-sm"
                    style={{ backgroundColor: formData.color }}
                  />
                  <HexColorPicker
                    color={formData.color}
                    onChange={(color) => setFormData({ ...formData, color })}
                    style={{ width: "150px", height: "150px" }}
                  />
                </div>
              </div>

              <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded">
                <span className="font-medium">Location:</span>{" "}
                {newPin.latitude.toFixed(6)}, {newPin.longitude.toFixed(6)}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  setNewPin(null);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleCreatePin}>
                <Plus className="h-4 w-4 mr-1" />
                Add Pin
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Overlay help text */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-md shadow-lg text-xs text-slate-600">
        {isAuthenticated
          ? "Click anywhere on the map to add a pin"
          : "Sign in to add pins"}
      </div>
    </div>
  );
};

export default MyMap;
