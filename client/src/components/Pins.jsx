import { useState, useEffect } from 'react';
import { MapPin, Calendar, Clock, Ruler, Search, Trash2 } from 'lucide-react';
import { fetchPins, deletePin } from '../api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '../context/AuthContext';

// Difficulty Badge component
const DifficultyBadge = ({ difficulty }) => {
  const colors = {
    Easy: "bg-green-100 text-green-700 border-green-200",
    Moderate: "bg-amber-100 text-amber-700 border-amber-200",
    Difficult: "bg-red-100 text-red-700 border-red-200"
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${colors[difficulty]}`}>
      {difficulty}
    </span>
  );
};

const Pins = () => {
  const [pins, setPins] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("All");
  const { toast } = useToast();
  const { user } = useAuth();

  const loadPins = async () => {
    try {
      const fetchedPins = await fetchPins();
      setPins(fetchedPins.data || []);
    } catch (err) {
      console.error("Error fetching pins:", err);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load pins. Please try again."
      });
    }
  };

  useEffect(() => {
    loadPins();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this pin?")) return;
    try {
      await deletePin(id);
      toast({ title: "Deleted", description: "Pin removed successfully" });
      loadPins();
    } catch (err) {
      console.error("Delete error:", err);
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message || "Failed to delete pin"
      });
    }
  };

  const filteredPins = pins.filter(pin => {
    const matchesSearch = pin.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = filterDifficulty === "All" || pin.difficulty === filterDifficulty;
    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Trail Directory</h1>
          <p className="text-slate-500">Manage and explore all recorded trail pins.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search pins..."
              className="pl-10 w-full sm:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {["All", "Easy", "Moderate", "Difficult"].map((diff) => (
              <Button
                key={diff}
                variant={filterDifficulty === diff ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterDifficulty(diff)}
              >
                {diff}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {filteredPins.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-xl border-2 border-dashed">
          <MapPin className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No pins found</h3>
          <p className="text-slate-500">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPins.map((pin) => (
            <Card key={pin.id} className="group hover:shadow-md transition-shadow overflow-hidden">
              <div className="h-2 w-full" style={{ backgroundColor: pin.color }} />
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <DifficultyBadge difficulty={pin.difficulty} />
                  {pin.added_by === user?.id && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-destructive"
                      onClick={() => handleDelete(pin.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <CardTitle className="mt-2 text-xl">{pin.description}</CardTitle>
                <CardDescription className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {pin.latitude?.toFixed(4)}, {pin.longitude?.toFixed(4)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Ruler className="h-4 w-4" />
                    <span>{pin.length} km</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock className="h-4 w-4" />
                    <span>{pin.time} h</span>
                  </div>
                </div>
                <div className="pt-4 border-t flex justify-between items-center text-[11px] text-slate-400">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {pin.created_at ? new Date(pin.created_at).toLocaleDateString() : 'N/A'}
                  </div>
                  <span>By: {pin.user_name || 'Unknown'}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Pins;
