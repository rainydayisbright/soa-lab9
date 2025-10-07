from fastapi import FastAPI, Query
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import openmeteo_requests
import pandas as pd
import requests_cache
from retry_requests import retry

app = FastAPI()

# Setup session cache + retry
cache_session = requests_cache.CachedSession('.cache', expire_after=3600)
retry_session = retry(cache_session, retries=5, backoff_factor=0.2)
openmeteo = openmeteo_requests.Client(session=retry_session)

# Serve static files ที่ /homework
app.mount("/homework", StaticFiles(directory="static", html=True), name="static")

@app.get("/homework/weather/hourly")
async def get_hourly_temperature(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180)
):
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "hourly": "temperature_2m",
        "bounding_box": "-90,-180,90,180",
    }
    responses = openmeteo.weather_api(url, params=params)
    response = responses[0]

    hourly = response.Hourly()
    hourly_temperature_2m = hourly.Variables(0).ValuesAsNumpy()

    time_index = pd.date_range(
        start=pd.to_datetime(hourly.Time(), unit="s", utc=True),
        end=pd.to_datetime(hourly.TimeEnd(), unit="s", utc=True),
        freq=pd.Timedelta(seconds=hourly.Interval()),
        inclusive="left"
    )

    hourly_dataframe = pd.DataFrame({
        "datetime": time_index,
        "temperature_2m": hourly_temperature_2m
    })

    result = hourly_dataframe.to_dict(orient="records")
    return JSONResponse(content=result)
