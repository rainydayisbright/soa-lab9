from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import http.client
import json

app = FastAPI()

# อนุญาต CORS สำหรับทุกที่ (ใน dev) ถ้าต้องการจำกัด ให้เปลี่ยน origins เป็น list ของ URL ที่อนุญาต
origins = [
    "http://localhost:3000",
    "http://localhost:5500",
    "http://localhost:8000",  # หรืออื่น ๆ ที่ frontend จะเรียกจาก origin นี้
    "*",  # ใช้ * เพื่ออนุญาตทุก origin (ใน dev เท่านั้น!)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # หรือ ["*"] เพื่อเปิดให้ทุก origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def read_data():
    conn = http.client.HTTPSConnection("gateway.api.bot.or.th")
    headers = {
        'Accept': "application/json",
        'Authorization': "eyJvcmciOiI2NzM1NzgwZWM4YzFlYjAwMDEyYTM3NzEiLCJpZCI6IjFjNTU5MzVhZGNhNTRhOGFhZTkwYzY4NWFjNGFiN2RmIiwiaCI6Im11cm11cjEyOCJ9"
    }
    endpoint = "/Stat-ReferenceRate/v2/DAILY_REF_RATE/?start_period=2024-01-01&end_period=2024-01-31"
    conn.request("GET", endpoint, headers=headers)
    res = conn.getresponse()
    data = res.read()
    json_data = json.loads(data.decode("utf-8"))

    return json_data
    