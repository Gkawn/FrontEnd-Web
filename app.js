async function getData() {
    try {
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: 37.57,
                longitude: 126.98,
                current: 'temperature_2m,weather_code',
                hourly: 'temperature_2m',
                daily: 'weather_code,temperature_2m_max,temperature_2m_min',
                forecast_days: 7,
                timezone: 'Asia/Seoul'
            }
        });
        console.log("성공!");
        showCurrent(response.data);
        showHourly(response.data.hourly)
        showForecast(response.data.daily)
        console.log("현재 기온:", response.data.current.temperature_2m);
    } catch (error) {
        console.error("실패", error.message);
        alert("데이터를 가져오는 데 실패했습니다. 다시 시도해주세요.");
    }
}

let days = ["일","월","화","수","목","금","토"];

function showForecast(daily) {
    let html ="";

    for (let i = 0; i < daily.time.length; i ++) {
        let d = new Date(daily.time[i] + "T00:00:00");
        let info = weatherInfo(daily.weather_code[i]);
        let dayName = days[d.getDay()];

        html += '<div class="forecast-item">';
        html += '<p>' + dayName + '</p>';
        html += '<p>' + (d.getMonth() + 1) + '/' + d.getDate() + '</p>';
        html += '<p>' + info.icon + '</p>';
        html += '<p>' + Math.round(daily.temperature_2m_max[i]) + '° / ' + Math.round(daily.temperature_2m_min[i]) + '°</p>';
        html += '</div>';
    }

    $("#forecast-list").html(html);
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
    } else if (code <= 48) {
        return { icon: "🌫️", text: "안개" };
    } else if (code <= 82) {
        return { icon: "🌧️", text: "비" };
    } else if (code <= 86) {
        return { icon: "🌨️", text: "눈" };
    } else return { icon: "⛈️", text: "뇌우" };
}

function showHourly(hourly) {
    let labels = [];
    let temps = hourly.temperature_2m.slice(0,24);

    for (let i = 0; i < 24; i++) {
        labels.push(hourly.time[i].slice(11,13) + "시");
    }

    new Chart(document.getElementById("hourly-chart"), {
        type : "line",
        data : {
            labels : labels,
            datasets : [
                {
                    label : "기온 (°C)",
                    data : temps,
                    borderColor : "#2563eb",
                    tension : 0.35
                }
            ]
        }
    });
}
$(document).ready(function () {
    getData();
})
