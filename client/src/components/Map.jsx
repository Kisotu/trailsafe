import { useState, useEffect } from "react";
import Map, {
  Marker,
  Popup,
  NavigationControl,
  GeolocateControl,
  FullscreenControl,
} from "react-map-gl";
import { useUser } from "@clerk/clerk-react";
import { MapPin, Info, Clock, Ruler, Mountain, Trash2, Edit2 } from "lucide-react";
import "mapbox-gl/dist/mapbox-gl.css";

import { createPin, fetchPins, deletePin, updatePin } from "../api";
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

function MyMap() {
  const { user } = useUser();
  const { toast } = useToast();

  const [viewport, setViewport] = useState({
    latitude: -0.0236,
    longitude: 37.9062,
    zoom: 6,
    bearing: 0,
    pitch: 0,
  });

  const [selectedPin, setSelectedPin] = useState(null);
  const [newPin, setNewPin] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPinsData = async () => {
    try {
      const result = await fetchPins();
      setPins(result.data);
    } catch (err) {
      console.error("Error fetching pins", err);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load pins from server.",
      });
    }
  };

  useEffect(() => {
    fetchPinsData();
  }, []);

  const handleMapClick = (event) => {
    if (isEditing) return;
    const { lngLat } = event;
    setNewPin({
      latitude: lngLat.lat,
      longitude: lngLat.lng,
      color: "#3b82f6",
      difficulty: "Easy",
      length: 0,
      time: 0,
      description: "",
      addedBy: user?.primaryEmailAddress?.emailAddress || user?.id,
    });
    setSelectedPin(null);
  };

  const handleCreatePin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formattedLocation = `${newPin.latitude},${newPin.longitude}`;
      await createPin({
        ...newPin,
        location: formattedLocation,
      });
      toast({
        title: "Success",
        description: "New pin added to the map!",
      });
      setNewPin(null);
      fetchPinsData();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create pin.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formattedLocation = `${selectedPin.location.coordinates[1]},${selectedPin.location.coordinates[0]}`;
      await updatePin(selectedPin._id, {
        ...selectedPin,
        location: formattedLocation,
      });
      toast({
        title: "Success",
        description: "Pin updated successfully!",
      });
      setIsEditing(false);
      fetchPinsData();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update pin.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePin = async (id) => {
    if (!window.confirm("Are you sure you want to delete this pin?")) return;
    try {
      await deletePin(id);
      toast({
        title: "Deleted",
        description: "Pin has been removed.",
      });
      setSelectedPin(null);
      fetchPinsData();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete pin.",
      });
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-10rem)] rounded-xl overflow-hidden shadow-inner border bg-slate-100">
      <Map
        {...viewport}
        onMove={(evt) => setViewport(evt.viewState)}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/outdoors-v12"
        mapboxAccessToken={MAPBOX_TOKEN}
        onClick={handleMapClick}
      >
        <NavigationControl position="top-right" />
        <GeolocateControl position="top-right" />
        <FullscreenControl position="top-right" />

        {pins.map((pin) => (
          <Marker
            key={pin._id}
            longitude={pin.location.coordinates[0]}
            latitude={pin.location.coordinates[1]}
            anchor="bottom"
          >
            <MapPin
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                setSelectedPin(pin);
                setNewPin(null);
                setIsEditing(false);
              }}
              className="w-8 h-8 cursor-pointer drop-shadow-lg transition-transform hover:scale-110"
              fill={pin.color}
              color="white"
              strokeWidth={1.5}
            />
          </Marker>
        ))}

        {newPin && (
          <Popup
            latitude={newPin.latitude}
            longitude={newPin.longitude}
            onClose={() => setNewPin(null)}
            closeOnClick={false}
            className="z-50"
          >
            <Card className="w-72 border-none shadow-none">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-lg">Add New Pin</CardTitle>
                <CardDescription>Share trail details with others.</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <form onSubmit={handleCreatePin} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="desc">Description</Label>
                    <Input
                      id="desc"
                      placeholder="E.g. Beautiful waterfall"
                      value={newPin.description}
                      onChange={(e) => setNewPin({ ...newPin, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor="diff">Difficulty</Label>
                      <Select
                        value={newPin.difficulty}
                        onValueChange={(val) => setNewPin({ ...newPin, difficulty: val })}
                      >
                        <SelectTrigger id="diff">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Easy">Easy</SelectItem>
                          <SelectItem value="Moderate">Moderate</SelectItem>
                          <SelectItem value="Difficult">Difficult</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="color">Color</Label>
                      <Input
                        id="color"
                        type="color"
                        className="h-10 p-1"
                        value={newPin.color}
                        onChange={(e) => setNewPin({ ...newPin, color: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor="len">Length (km)</Label>
                      <Input
                        id="len"
                        type="number"
                        step="0.1"
                        value={newPin.length}
                        onChange={(e) => setNewPin({ ...newPin, length: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="time">Time (h)</Label>
                      <Input
                        id="time"
                        type="number"
                        step="0.5"
                        value={newPin.time}
                        onChange={(e) => setNewPin({ ...newPin, time: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Saving..." : "Drop Pin"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </Popup>
        )}

        {selectedPin && (
          <Popup
            latitude={selectedPin.location.coordinates[1]}
            longitude={selectedPin.location.coordinates[0]}
            onClose={() => setSelectedPin(null)}
            closeOnClick={false}
          >
            <Card className="w-72 border-none shadow-none">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-lg flex items-center justify-between">
                  {isEditing ? "Edit Pin" : selectedPin.description}
                  {!isEditing && (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsEditing(true)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeletePin(selectedPin._id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {isEditing ? (
                  <form onSubmit={handleUpdatePin} className="space-y-3">
                    <div className="space-y-1">
                      <Label>Description</Label>
                      <Input
                        value={selectedPin.description}
                        onChange={(e) => setSelectedPin({ ...selectedPin, description: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label>Difficulty</Label>
                        <Select
                          value={selectedPin.difficulty}
                          onValueChange={(val) => setSelectedPin({ ...selectedPin, difficulty: val })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Easy">Easy</SelectItem>
                            <SelectItem value="Moderate">Moderate</SelectItem>
                            <SelectItem value="Difficult">Difficult</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label>Color</Label>
                        <Input
                          type="color"
                          className="h-10 p-1"
                          value={selectedPin.color}
                          onChange={(e) => setSelectedPin({ ...selectedPin, color: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1" disabled={loading}>
                        Save
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Mountain className="h-4 w-4 text-slate-500" />
                      <span className="font-medium">Difficulty:</span>
                      <span className={
                        selectedPin.difficulty === "Easy" ? "text-green-600" :
                        selectedPin.difficulty === "Moderate" ? "text-amber-600" : "text-red-600"
                      }>{selectedPin.difficulty}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Ruler className="h-4 w-4 text-slate-500" />
                      <span className="font-medium">Length:</span>
                      <span>{selectedPin.length} km</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-500" />
                      <span className="font-medium">Estimated Time:</span>
                      <span>{selectedPin.time} h</span>
                    </div>
                    <div className="pt-2 border-t text-[10px] text-slate-400 flex justify-between">
                      <span>Added by: {selectedPin.addedBy?.split('@')[0]}</span>
                      <span>{new Date(selectedPin.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </Popup>
        )}
      </Map>
    </div>
  );
}

export default MyMap;
