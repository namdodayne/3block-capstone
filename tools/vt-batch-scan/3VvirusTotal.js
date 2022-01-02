require("./constants");
var calculatePercent = require("./analysisResVTAPI");
var hashURL = require("./hashURL.js");
const axios = require("axios").default;

async function checkURLFile(url, API_KEY) {
    //const url = "http://pornhub.com/";
    const id = hashURL(url);

    const options = {
        method: "GET",
        url: "https://www.virustotal.com/api/v3/urls/" + id,
        headers: {
            Accept: "application/json",
            "x-apikey": API_KEY,
        },
    };

    return new Promise((resolve, reject) => {
        axios
            .request(options)
            .then(function (response) {
                return response.data.data.attributes;
            })
            .then((res) => {
                //console.log(calculatePercent(res));
                resolve(calculatePercent(res));
            })
            .catch(function (err) {
                //console.log(url, "err");
                //console.log(err);
                reject(url, "err");
            });
    });
}

async function test(API_KEY) {
    const a = await checkURLFile("pornhub.com", API_KEY);
    console.log(a);
}
test(API_KEY_VIRUSTOTAL[2]);
