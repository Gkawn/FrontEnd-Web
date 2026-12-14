async function getData() {
    try {
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: 37.57,
                longitude: 126.98,
                current: 'temperature_2m,weather_code',
                hourly: 'temperature_2m',
                daily: 'temperature_2m_max,temperature_2m_min',
                forecast_days: 7,
                timezone: 'Asia/Seoul'
            }
        });
        console.log("성공!");
        showCurrent(response.data);
        console.log("현재 기온:", response.data.current.temperature_2m);
    } catch (error) {
        console.error("실패", error.message);
        alert("데이터를 가져오는 데 실패했습니다. 다시 시도해주세요.");
    }
}

function showCurrent(data) {
    let temp = data.current.temperature_2m;
    let code = data.current.weather_code;
    $("#current-temp").text(Math.round(temp) + "°C");
    let info = weatherInfo(code);
    $("#current-icon").text(info.icon);
    $("#current-desc").text(info.text);
}

function weatherInfo(code) {
    if (code == 0) {
        return { icon: "☀️", text: "맑음" };
    } else if (code <= 3) {
        return { icon: "☁️", text: "흐림" };
    } else if (code <= 61) {
        return { icon: "❄️", text: "눈" };
    }
}
$(document).ready(function () {
    getData();
})
