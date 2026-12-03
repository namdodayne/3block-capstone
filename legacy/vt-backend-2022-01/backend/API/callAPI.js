fetch("http://localhost:3000/api/3block/system/virustotal/v3", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        url: "https://google.com/",
    }),
})
    .then((response) => response.json())
    .then((json) => console.log(json));
