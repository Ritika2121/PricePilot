import React, { useEffect, useState } from "react";
import axios from "axios";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Title
} from "chart.js";

import { Line } from "react-chartjs-2";
import "./PriceHistoryChart.css";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Title
);

const PriceHistoryChart = ({ productId }) => {
    const [history, setHistory] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!productId) return;

        const fetchPriceHistory = async () => {
            try {
                setLoading(true);
                setError("");

                const [historyResponse, summaryResponse] =
                    await Promise.all([
                        axios.get(
                            `http://localhost:5000/api/price-history/${productId}`
                        ),
                        axios.get(
                            `http://localhost:5000/api/price-history/${productId}/summary`
                        )
                    ]);

                setHistory(historyResponse.data.data || []);
                setSummary(summaryResponse.data.data || null);

            } catch (err) {
                console.error("Price history error:", err);

                setError(
                    "Unable to load price history. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPriceHistory();
    }, [productId]);

    if (loading) {
        return <div className="price-history-message">
            Loading price history...
        </div>;
    }

    if (error) {
        return <div className="price-history-message">
            {error}
        </div>;
    }

    if (!history.length) {
        return <div className="price-history-message">
            No price history available for this product yet.
        </div>;
    }

    const sellerGroups = {};

    history.forEach((item) => {
        const seller = item.seller_name || `Seller ${item.seller_id}`;

        if (!sellerGroups[seller]) {
            sellerGroups[seller] = [];
        }

        sellerGroups[seller].push(item);
    });

    const labels = [
        ...new Set(
            history.map(item =>
                new Date(item.recorded_at).toLocaleString()
            )
        )
    ];

    const datasets = Object.entries(sellerGroups).map(
        ([seller, records], index) => {
            const color = [
                "#2563eb",
                "#16a34a",
                "#ea580c",
                "#9333ea",
                "#0891b2"
            ][index % 5];

            const priceMap = new Map(
                records.map(item => [
                    new Date(item.recorded_at).toLocaleString(),
                    Number(item.price)
                ])
            );

            return {
                label: seller,
                data: labels.map(label =>
                    priceMap.has(label) ? priceMap.get(label) : null
                ),
                borderColor: color,
                backgroundColor: color,
                tension: 0.35,
                spanGaps: false
            };
        }
    );

    const chartData = {
        labels,
        datasets
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                position: "bottom"
            },
            tooltip: {
                callbacks: {
                    label: (context) =>
                        `${context.dataset.label}: ₹${context.parsed.y}`
                }
            }
        },

        scales: {
            y: {
                beginAtZero: false,
                ticks: {
                    callback: value => `₹${value}`
                }
            },
            x: {
                title: {
                    display: true,
                    text: "Recorded Date"
                }
            }
        }
    };

    return (
        <section className="price-history-section">

            <div className="price-history-heading">
                <h2>Price History & Trends</h2>
                <p>Track how product prices change over time.</p>
            </div>

            {summary && (
                <div className="price-summary-grid">

                    <div className="price-summary-card">
                        <span>Current Lowest Price</span>
                        <h3>
                            ₹{Number(
                                summary.current_lowest_price || 0
                            ).toLocaleString("en-IN")}
                        </h3>
                    </div>

                    <div className="price-summary-card">
                        <span>Lowest Recorded Price</span>
                        <h3>
                            ₹{Number(
                                summary.lowest_recorded_price || 0
                            ).toLocaleString("en-IN")}
                        </h3>
                    </div>

                    <div className="price-summary-card">
                        <span>Highest Recorded Price</span>
                        <h3>
                            ₹{Number(
                                summary.highest_recorded_price || 0
                            ).toLocaleString("en-IN")}
                        </h3>
                    </div>

                </div>
            )}

            <div className="price-chart-container">
                <Line data={chartData} options={chartOptions} />
            </div>

        </section>
    );
};

export default PriceHistoryChart;