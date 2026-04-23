import { ArrowRight, Shield, Map as MapIcon, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-slate-50 py-20 px-4 border-b">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl mb-6">
            Explore the Wild, <span className="text-primary">Stay Safe</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-slate-600 mb-10">
            Join thousands of hikers sharing real-time safety updates and trail
            conditions. Your guide to safer, more enjoyable outdoor adventures.
          </p>
          <div className="flex justify-center gap-4">
            {isAuthenticated ? (
              <Button asChild size="lg" className="px-8">
                <Link to="/dashboard">
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="px-8">
                <Link to="/register">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            )}
            <Button variant="outline" size="lg">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-none shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Share Experience</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Mark hazards, water sources, and safety ratings. Help fellow
                  hikers stay prepared.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Community Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Get real-time feedback from the community on trail
                  accessibility and difficulty.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <MapIcon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Interactive Maps</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Detailed outdoor maps with custom pins and safety annotations
                  for your favorite trails.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats/Social Proof */}
      <section className="bg-slate-900 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-4xl font-bold mb-2">10k+</p>
            <p className="text-slate-400">Active Hikers</p>
          </div>
          <div>
            <p className="text-4xl font-bold mb-2">50k+</p>
            <p className="text-slate-400">Pins Dropped</p>
          </div>
          <div>
            <p className="text-4xl font-bold mb-2">2.5k+</p>
            <p className="text-slate-400">Trails Mapped</p>
          </div>
          <div>
            <p className="text-4xl font-bold mb-2">100%</p>
            <p className="text-slate-400">Community Driven</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
