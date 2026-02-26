import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AF19FF"];

export default function Statistiques() {
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formationStats, setFormationStats] = useState([]);
  const [moduleStats, setModuleStats] = useState([]);

  useEffect(() => {
    const fetchInscriptions = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const response = await axios.get(
          "https://127.0.0.1:8000/api/inscription/list",
          { headers }
        );
        setInscriptions(response.data);

        const formationCount = {};
        const moduleCount = {};

        response.data.forEach((item) => {
          if (item.formation) {
            const name = item.formation.titreForm;
            formationCount[name] = (formationCount[name] || 0) + 1;
          } else if (item.module) {
            const name = item.module.titreMod;
            moduleCount[name] = (moduleCount[name] || 0) + 1;
          }
        });

        setFormationStats(
          Object.entries(formationCount).map(([name, count]) => ({
            name,
            count,
          }))
        );
        setModuleStats(
          Object.entries(moduleCount).map(([name, count]) => ({
            name,
            count,
          }))
        );
      } catch (error) {
        console.error("Erreur lors du chargement des inscriptions :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInscriptions();
  }, []);

  if (loading) return <p>Chargement des statistiques...</p>;

   return (
    <>
      <h1 className="text-2xl text-center font-bold mb-4">📊 Statistiques des inscriptions</h1>
      {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6"> */}
      <div className="flex">
      
        <div className="mb-10 w-1/2">
          <h2 className="text-xl text-center font-semibold mb-2">Nombre d'étudiants par formation</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={formationStats}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count">
                {formationStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mb-10 w-1/2">
          <h2 className="text-xl text-center font-semibold mb-2">Répartition des inscriptions par module</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={moduleStats}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {moduleStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
     
      </div>
    </>
  );

}