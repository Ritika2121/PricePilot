import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api"
});

// Search, filter and sort products
export const searchProducts = (keyword = "", filters = {}) => {

    const params = {};

    if (keyword.trim()) {
        params.keyword = keyword.trim();
    }

    if (filters.category) {
        params.category = filters.category;
    }

    if (filters.minPrice !== "" && filters.minPrice !== undefined) {
        params.minPrice = filters.minPrice;
    }

    if (filters.maxPrice !== "" && filters.maxPrice !== undefined) {
        params.maxPrice = filters.maxPrice;
    }

    if (filters.seller) {
        params.seller = filters.seller;
    }

    if (filters.sort) {
        params.sort = filters.sort;
    }

    return API.get("/products/search", { params });
};

export default API;