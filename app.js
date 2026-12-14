async function getData(city) {
    showStatus(city.name + " 날씨를 불러오는 중 입니다...", false);
    try {
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: city.lat,
                longitude: city.lon,
                current: 'temperature_2m,weather_code',
                hourly: 'temperature_2m',
                daily: 'weather_code,temperature_2m_max,temperature_2m_min',
                forecast_days: 7,
                timezone: 'Asia/Seoul'
            }
        });
        console.log("성공!");
        $("#current-city").text(city.name);
        showCurrent(response.data);
        showHourly(response.data.hourly)
        showForecast(response.data.daily)
        console.log("현재 기온:", response.data.current.temperature_2m);
        showStatus("", false);
    } catch (error) {
        console.error("실패", error.message);
        showStatus("날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",true);
    }
}

let days = ["일","월","화","수","목","금","토"];

let chart = null;

let cities = [
    { name : "서울", lat:37.5, lon: 126.9},
    { name : "부산", lat:35.1, lon: 129.0},
    { name : "대구", lat:35.8, lon: 128.6},
    { name : "인천", lat:37.4, lon: 126.7},
    { name : "광주", lat:35.15, lon: 126.8},
    { name : "제주", lat:33.4, lon: 126.5}
];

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

    if(chart === null) {
        chart = new Chart(document.getElementById("hourly-chart"), {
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
    } else {
        chart.data.labels = labels;
        chart.data.datasets[0].data = temps;
        chart.update();
    }
    
}

function showStatus(message, isError) {
    $("#status").toggleClass("error", isError).text(message);
}
$(document).ready(function () {
    for (let i = 0; i < cities.length; i++) {
        $("#city-list").append(
            '<button type="button" class="city-btn" data-index="' + i + '">' + cities[i].name + '</button>'
        );
    }

    $("#city-list").on("click",".city-btn", function() {
        $(".city-btn").removeClass("active");
        $(this).addClass("active");

        let index = $(this).data("index");
        let city = cities[index];
        getData(city);
    });

    $(".city-btn").first().addClass("active");
    getData(cities[0]);
})
