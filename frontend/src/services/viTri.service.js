import api from "./api"

export const viTriService =   {
    //lấy tất cả vị trí
    getAll: () => api.get("/vi-tri")
}