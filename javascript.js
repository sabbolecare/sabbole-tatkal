let finalData = {subs_credentials: {}, rctc_credentials: {}, incognitoWindows: {}, journey_details: {}, passenger_details: [], travel_preferences: {}, other_preferences: {}, vpa: {}};
document.addEventListener('DOMContentLoaded', function() {
    const statusElement = document.getElementById('status');
    const desc = document.getElementById('desc');
    function updateButton(state) {
        if (state) {
        statusElement.textContent = 'Enabled';
        statusElement.style.color = 'lime';
        desc.textContent = 'CSP is DISABLED → Full Stealth Active!';
        } else {
        statusElement.textContent = 'Disabled';
        statusElement.style.color = 'red';
        desc.textContent = 'CSP is ACTIVE → Scripts blocked';
        }
    }
    chrome.storage.sync.get(['disableCSP'], function(result) {
        const current = result.disableCSP ?? false;
        updateButton(current);
    });
    statusElement.addEventListener('click', () => {
        chrome.storage.sync.get(['disableCSP'], function(result) {
            const newState = !result.disableCSP;
            chrome.storage.sync.set({ disableCSP: newState }, () => {
                updateButton(newState);
            });
        });
    });
});
function autocompleteSourcDstTrain(e, t, a){
    var r;
    function n(e){
        if (!e) return !1; !(function (e){
            for (var t = 0; t < e.length; t++)
                e[t].classList.remove("autocomplete-active");
        })(e),
        r >= e.length && (r = 0),
        r < 0 && (r = e.length - 1),
        e[r].classList.add("autocomplete-active");
    }
    function o(t){
        for(var a = document.getElementsByClassName("autocomplete-items"), r = 0; r < a.length; r++) t != a[r] && t != e && a[r].parentNode.removeChild(a[r]);
    }
    e.addEventListener("input", function (n) {
        var s, c, l, i = this.value;
        if((o(), !i)) return !1;
        for(r = -1, (s = document.createElement("DIV")).setAttribute( "id", this.id + "autocomplete-list" ), s.setAttribute("class", "autocomplete-items"), this.parentNode.appendChild(s), l = 0;l < t.length;l++)
        t[l].toUpperCase().includes(i.toUpperCase()) && (
            ((c = document.createElement("DIV")).innerHTML = "<strong>" + t[l].substr(0, i.length) + "</strong>"),
            (c.innerHTML += t[l].substr(i.length)),
            (c.innerHTML += "<input type='hidden' value='" + t[l] + "'>"),
            c.addEventListener("click", function (t){
                if (((e.value = this.getElementsByTagName("input")[0].value), "SOURCE" == a && (finalData.journey_details.from = this.getElementsByTagName("input")[0].value), "DEST" == a && (finalData.journey_details.destination = this.getElementsByTagName("input")[0].value), "TRAIN" == a) ) {
                    const e = this.getElementsByTagName("input")[0].value;
                    finalData.journey_details["train-no"] = e.trim();
                }
                "BOARDING" == a && (finalData.journey_details.boarding = this.getElementsByTagName("input")[0].value), o();
            }),
            s.appendChild(c)
        );
    }),
    e.addEventListener("keydown", function (e){
        var t = document.getElementById(this.id + "autocomplete-list");
        t && (t = t.getElementsByTagName("div")), 40 == e.keyCode ? (r++, n(t)) : 38 == e.keyCode ? (r--, n(t)) : 13 == e.keyCode && (e.preventDefault(), r > -1 && t && t[r].click());
    }),
    document.addEventListener("click", function (e){
        o(e.target);
    });
}
const stationData = [], stationList = [];
async function fetchStationData(){
    try {
        const e = await fetch("stationlist.json");
        if(!e.ok)
            throw (
                (alert("Unable to fetch station data", `HTTP error! status: ${e.status}`),
                new Error("Unable to fetch station data", `HTTP error! status: ${e.status}`))
            );
            const t = await e.json();
            stationData.push(...t);
            for (let e in stationData)
                stationList.push(stationData[e].name+" - "+stationData[e].code);
                return stationList;
    }
    catch (e){
        throw(
            (console.error("Station date fetching error:", e),
            alert("Station data fetching error:", e), e)
        );
    }
}
async function fetchTrainData() {
    try{
        const e = await fetch("train_data.js");
        if(!e.ok)
            throw (
                (alert("Unable to fetch train data", `HTTP error! status: ${e.status}`),
                new Error("Unable to fetch train data", `HTTP error! status: ${e.status}`))
            );
            return (await e.text()).split(/\r?\n/);
    }
    catch (e){
        throw(
            (console.error("Train data fetching error:", e),
            alert("Train data fetching error:", e), e)
        );
    }
}

async function getIPLocation() {
  const endpoints = [
    {
      url: 'https://ipwho.is/',
      parse: json => ({ ip: json.ip, lat: json.latitude, lon: json.longitude })
    },
    {
      url: 'https://ipapi.co/json/',
      parse: json => ({ ip: json.ip, lat: json.latitude, lon: json.longitude })
    },
    {
      // user requested ipinfo without token
      url: 'https://ipinfo.io/json',
      parse: json => {
        if (!json.loc) return null;
        const [lat, lon] = json.loc.split(',');
        return {
          ip: json.ip || json.hostname, lat, lon
        };
      }
    },
    {
      url: 'https://api.ipify.org?format=json',
      parse: json => ({ ip: json.ip })
    }
  ];
  for (const ep of endpoints) {
    try {
      const res = await fetch(ep.url, { cache: 'no-store', mode: 'cors' });
      if (!res.ok) throw new Error("Status " + res.status);
        const json = await res.json();
        const parsed = ep.parse(json);
      if (parsed && parsed.ip && parsed.lat && parsed.lon || parsed.ip) {
        return parsed; // success → return IP + lat/lon
      }
    } catch (err) {
      console.warn("Failed:", ep.url, err);
    }
  }
  throw new Error("No endpoint returned valid data");
}
var getUserStatus = false, getValidity = false, cur_ip = '', lat = '', lon = '';
function latlonip(){
  getIPLocation().then(data => {
    cur_ip = data.ip;
    lat    = data.lat;
    lon    = data.lon;
    fetch('configuration.json').then(response => response.json()).then(result => {
      const userData = result.find(user => user.ip === cur_ip);
      const now     = new Date(),curDay=now.getDate(),curMonth=now.getMonth()+1,curYear=now.getFullYear(),curHour=now.getHours(),curMin=now.getMinutes(),curSec=now.getSeconds();
      const expiryElement = document.getElementById("UserPlanExpairy");
      if(userData && ((userData.ip === cur_ip && userData.lt === lat && userData.lg === lon) || (userData.ip === cur_ip))){
        getUserStatus = true;
        document.querySelector('#sabbole_key').innerHTML=userData.id;
        const curDate = new Date(curYear,curMonth,curDay,curHour,curMin,curSec);
        const tarDate = new Date(curYear,userData.ex.slice(0,2),userData.ex.slice(2,4),userData.ex.slice(4,6),userData.ex.slice(6,8),userData.ex.slice(8,10));
        localStorage.setItem('plan_expiry',userData.ex);
        chrome.storage.local.set({
          plan_expiry: userData.ex
        });
        if(curDate.getTime()<=tarDate.getTime() && curDate.getTime()>=(tarDate.getTime()-(1000*60*60*24*35))){
          getValidity = true;
          expiryElement.style.color = "green";
        }else{
          getValidity = false;
          localStorage.setItem('plan_expiry',(curYear+','+curMonth+','+(curDay-1)+','+curHour+','+curMin+','+curSec));
          expiryElement.style.color = "red";
        }
      }else{
        const user_id  = document.querySelector('#request-id').value;
        const userData = result.find(user => user.id === user_id);
        if(userData && (userData.lt === lat && userData.lg === lon || user_id === userData.id)){
          getUserStatus = true;
          document.querySelector('#sabbole_key').innerHTML=userData.id;
          const curDate = new Date(curYear,curMonth,curDay,curHour,curMin,curSec);
          const tarDate = new Date(curYear,userData.ex.slice(0,2),userData.ex.slice(2,4),userData.ex.slice(4,6),userData.ex.slice(6,8),userData.ex.slice(8,10));
          localStorage.setItem('plan_expiry',userData.ex);
          chrome.storage.local.set({
            plan_expiry: userData.ex
          });
          if(curDate.getTime()<=tarDate.getTime() && curDate.getTime()>=(tarDate.getTime()-(1000*60*60*24*35))){
            getValidity = true;
            expiryElement.style.color = "green";
          }else{
            getValidity = false;
            localStorage.setItem('plan_expiry',(curYear+','+curMonth+','+(curDay-1)+','+curHour+','+curMin+','+curSec));
            expiryElement.style.color = "red";
          }
        }else{
          getUserStatus = false;
          localStorage.setItem('plan_expiry',(curYear+','+(curMonth-1)+','+curDay+','+curHour+','+curMin+','+curSec));
          document.querySelector('#sabbole_key').innerHTML='Invalid';
          if(localStorage.getItem('proxy_ip')){
            getValidity = true;
          }else{
            getValidity = false;
          }
        }
      }
    }).catch(error => console.log("Error: ", error));
  }).catch(error => console.log("Error: ", error));
}

latlonip();
function setIRCTCUsername(e){
    finalData.irctc_credentials || (finalData.irctc_credentials = {}), (finalData.irctc_credentials.user_name = e.target.value), console.log("data-update", finalData);
}
function setIRCTCPassword(e){
    (finalData.irctc_credentials.password = e.target.value), console.log("data-update", finalData);
}
function setPopupWindow(e) {
    finalData.incognitoWindows || (finalData.incognitoWindows = {}), (finalData.incognitoWindows[e.target.name] = "checkbox" === e.target.type ? e.target.checked : e.target.value);
}
function setFromStation(e){
    (finalData.journey_details.from = e.target.value.toUpperCase()), (document.querySelector("#from-station-input").value = e.target.value);
}
function setDestinationStation(e){
    (finalData.journey_details.destination = e.target.value.toUpperCase()), (document.querySelector("#destination-station-input").value = e.target.value);
}
function setBoardingStation(e){
    (finalData.journey_details.boarding = e.target.value.toUpperCase()), (document.querySelector("#boarding-station-input").value = e.target.value);
}
function setJourneyClass(e){
    (finalData.journey_details.class = e.target.value), (document.querySelector("#journey-class-input").value = e.target.value);
}
function setQuota(e) {
    (finalData.journey_details.quota = e.target.value), (document.querySelector("#quota-input").value = e.target.value);
}
function setFare(e) {
    (finalData.journey_details.fare = e.target.value), (document.querySelector("#fare-amount").value = e.target.value);
}
function journeyDateChanged(e) {
    finalData.journey_details.date = e.target.value;
}
function setTrainNumber(e) {
    (finalData.journey_details["train-no"] = e.target.value), (document.querySelector("#train-no").value = e.target.value);
}
function setPassengerDetails(e, t, a) {
    finalData.passenger_details[t] || (finalData.passenger_details[t] = {}), (finalData.passenger_details[t][e.target.name] = "checkbox" === e.target.type ? e.target.checked : e.target.value);
}
function setInfantDetails(e, t, a) {
    finalData.infant_details[t] || (finalData.infant_details[t] = {}), (finalData.infant_details[t][e.target.name] = e.target.value);
}
function setOtherPreferences(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences[e.target.name] = "checkbox" === e.target.type ? e.target.checked : e.target.value);
}
function setAutoCaptcha(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences[e.target.name] = "checkbox" === e.target.type ? e.target.checked : e.target.value);
}
function setOtherPreferencesVpa(e) {
    finalData.vpa || (finalData.vpa = {}), (finalData.vpa[e.target.name] = e.target.value);
}
function setAmazonUsername(e){
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences.amazonUsername = e.target.value), console.log("data-update", finalData);
}
function setAmazonpassword(e){
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences.amazonPassword = e.target.value), console.log("data-update", finalData);
}
function setpaymentMethod(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences.paymentmethod = e.target.value);
}
function setBackupPaymentMethod(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences.backup_payment_method = e.target.value);
}
function setCaptchaSubmitMode(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences[e.target.name] = "checkbox" === e.target.type ? e.target.checked : e.target.value);
}
function setCardDetails(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), "cardnumber" == e.target.name && (finalData.other_preferences[e.target.name] = e.target.value), "cardexpiry" == e.target.name && (finalData.other_preferences[e.target.name] = e.target.value), "cardcvv" == e.target.name && (finalData.other_preferences[e.target.name] = e.target.value), "cardholder" == e.target.name && (finalData.other_preferences[e.target.name] = e.target.value), "staticpassword" == e.target.name && (finalData.other_preferences[e.target.name] = e.target.value);
}
function setOtherPreferencesbooktime(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences[e.target.name] = e.target.value);
}
function setcardtype(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences[e.target.name] = e.target.value);
}
function setMobileNumber(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences[e.target.name] = e.target.value);
}
function setTravelPreferences(e) {
    finalData.travel_preferences || (finalData.travel_preferences = {}), (finalData.travel_preferences[e.target.name] = "checkbox" === e.target.type ? e.target.checked : e.target.value);
}
function setAvailabilyCheck(e) {
    finalData.travel_preferences || (finalData.travel_preferences = {}), (finalData.travel_preferences[e.target.name] = "checkbox" === e.target.type ? e.target.checked : e.target.value);
}
function setStaticPassword(e) {
    finalData.other_preferences || (finalData.other_preferences = {}), (finalData.other_preferences[e.target.name] = e.target.value);
}
function modifyUserData() {
    var keyValue   = ['ADMIN', 'SABBOLE', 'SBLRKP', 'SBLIST', 'SBLSHZ', 'SBLSNZ'];
    var sabboleKey = document.querySelector("#sabbole_key").innerText;
    var licenseKey = keyValue.some(k => sabboleKey.includes(k))?true:false;
    const e        = document.querySelector("#journey-class-input").value;
    var startTime    = "00:00:00";
    var endTime      = "00:00:00";
    var requiredTime = "00:00:00";
    var current_time = new Date().toString().split(" ")[4];
    ["1A", "2A", "3A", "3E", "CC", "EV", "EC"].includes(e.toUpperCase()) ? (startTime = "09:50:00", requiredTime = document.querySelector("#acbooktime").value, endTime = "10:10:00") : (startTime = "10:50:00", requiredTime = document.querySelector("#slbooktime").value, endTime = "11:10:00"), document.querySelector("#quota-input").value === "GN" && (startTime = "07:50:00", requiredTime = document.querySelector("#gnbooktime").value, endTime = "08:10:00");
    var workingTime = startTime <= requiredTime && current_time <= requiredTime && requiredTime <= endTime;
    (finalData.passenger_details = finalData.passenger_details ?.filter((e) => e.name?.length > 0 && e.age?.length > 0) ?.map((e) => ({
        name: e.name,
        age: e.age,
        gender: e.gender ?? "M",
        berth: e.berth ?? "",
        nationality: "IN",
        food: e.food ?? "V",
        passengerchildberth: e.passengerchildberth ?? !1,
    })) ?? []),
    (finalData.infant_details = finalData.infant_details ?.filter((e) => e.name?.length > 0) ?.map((e) => ({
        name: e.name,
        age: e.age ?? "0",
        gender: e.gender ?? "M",
    })) ?? []),
    // null == finalData.subs_credentials.ip_address && (finalData.subs_credentials.ip_address = document.getElementById("request-id").value),
    (finalData.subs_credentials.license_key = licenseKey),
    (finalData.subs_credentials.working_time = workingTime),
    null == finalData.subs_credentials.key && (finalData.subs_credentials.sabbole_key = sabboleKey),
    null == finalData.irctc_credentials.user_name && (finalData.irctc_credentials.user_name = document.getElementById("irctc-login").value),
    null == finalData.irctc_credentials.password && (finalData.irctc_credentials.password = document.getElementById("irctc-password").value),
    null == finalData.other_preferences.gnbooktime && (finalData.other_preferences.gnbooktime = document.getElementById("gnbooktime").value),
    null == finalData.other_preferences.acbooktime && (finalData.other_preferences.acbooktime = document.getElementById("acbooktime").value),
    null == finalData.other_preferences.slbooktime && (finalData.other_preferences.slbooktime = document.getElementById("slbooktime").value),
    null == finalData.journey_details.date && (finalData.journey_details.date = document.getElementById( "journey-date" ).value),
    null == finalData.journey_details.class && (finalData.journey_details.class = document.getElementById( "journey-class-input" ).value),
    null == finalData.journey_details.quota && (finalData.journey_details.quota = document.getElementById("quota-input").value),
    null == finalData.journey_details.fare && (finalData.journey_details.fare = document.getElementById("fare-amount").value),
    ("TQ" === finalData.journey_details.quota || "PT" === finalData.journey_details.quota) && finalData.passenger_details.length > 4 ? alert("For tatkal quota Maximum 4 passengers allowed."): (
        null == finalData.journey_details.boarding && (finalData.journey_details.boarding = ""),
        "" == document.getElementById("boarding-station-input").value && (finalData.journey_details.boarding = ""),
        null == finalData.other_preferences.mobileNumber && (finalData.other_preferences.mobileNumber = document.getElementById("mobileNumber").value),
        null == finalData.other_preferences.autoLogin && (finalData.other_preferences.autoLogin = true),
        // null == finalData.incognitoWindows.bookInPopup && (finalData.incognitoWindows.bookInPopup = true),
        null == finalData.other_preferences.autoCaptcha && (finalData.other_preferences.autoCaptcha = true),
        null == finalData.other_preferences.noFood && (finalData.other_preferences.noFood = true),
        null == finalData.other_preferences.autoUpgradation && (finalData.other_preferences.autoUpgradation = true),
        null == finalData.other_preferences.confirmberths && (finalData.other_preferences.confirmberths = (document.querySelector("#racallowed").checked==false)?true:false),
        null == finalData.travel_preferences.AvailabilityCheck && (finalData.travel_preferences.AvailabilityCheck = "A"),
        null == finalData.travel_preferences.travelInsuranceOpted && (finalData.travel_preferences.travelInsuranceOpted = "yes"),
        null == finalData.other_preferences.paymentmethod && (finalData.other_preferences.paymentmethod = document.getElementById("paymentMethod").value),
        null == finalData.other_preferences.backup_payment_method && (finalData.other_preferences.backup_payment_method = document.getElementById("backupPaymentMethod").value),
        !document.getElementById("paymentMethod").value.includes("UPIID") || isValid_UPI_ID(document.getElementById("vpa").value) ? (
            null == finalData.other_preferences.amazonUsername && (finalData.other_preferences.amazonUsername = document.getElementById("amazon_id").value),
            null == finalData.other_preferences.amazonPassword && (finalData.other_preferences.amazonPassword = document.getElementById("amazon_pass").value),
            null == finalData.other_preferences.CaptchaSubmitMode && (finalData.other_preferences.CaptchaSubmitMode = "A"),
            null == finalData.other_preferences.cardnumber && (finalData.other_preferences.cardnumber = document.getElementById("cardnumber").value),
            null == finalData.other_preferences.cardexpiry && (finalData.other_preferences.cardexpiry = document.getElementById("cardexpiry").value),
            null == finalData.other_preferences.cardcvv && (finalData.other_preferences.cardcvv = document.getElementById("cardcvv").value),
            null == finalData.other_preferences.cardholder && (finalData.other_preferences.cardholder = document.getElementById("cardholder").value),
            null == finalData.other_preferences.cardtype && (finalData.other_preferences.cardtype = document.getElementById("cardtype").value),
            null == finalData.other_preferences.staticpassword && (finalData.other_preferences.staticpassword = document.getElementById("staticpassword").value),
            null == finalData.journey_details["train-no"] && (console.log("Set default train no."), (finalData.journey_details["train-no"] = "00000 - DEFAULT")),
            chrome.storage.local.set(finalData),
            (sabboleKey == '' || sabboleKey == 'Invalid') ? (alert('License Key Not A Valid!\nPlease Save Again.'), window.location.reload(true)) : (alert("Data successfully saved !"), !confirm("Kya aap data Export karna chahte hain?")?'': exportExtensionData())
        ) : alert("Valid UPI ID is required for selected payment method.")
    );
}

function isValid_UPI_ID(e){
    let t = new RegExp("^[0-9A-Za-z.-]{2,256}@[A-Za-z]{2,64}$");
    return null != e && 1 == t.test(e);
}
function loadUserData(){
    chrome.storage.local.get(null, (e) => {
        if(Object.keys(e).length !== 0){
            (document.querySelector("#irctc-login").value = e.irctc_credentials.user_name),
            (document.querySelector("#irctc-password").value = e.irctc_credentials.password),
            (document.querySelector("#from-station-input").value = e.journey_details.from),
            (document.querySelector("#destination-station-input").value = e.journey_details.destination),
            (document.querySelector("#boarding-station-input").value = e.journey_details.boarding),
            (document.querySelector("#journey-date").value = e.journey_details.date),
            (document.querySelector("#journey-class-input").value = e.journey_details.class),
            (document.querySelector("#quota-input").value = e.journey_details.quota),
            (document.querySelector("#fare-amount").value = e.journey_details.fare),
            (document.querySelector("#train-no").value = `${e.journey_details["train-no"]}`),
            e.passenger_details.forEach((e, t) => {
                (document.querySelector(`#passenger-name-${t + 1}`).value = e.name ?? ""),
                (document.querySelector(`#age-${t + 1}`).value = e.age ?? ""),
                (document.querySelector(`#passenger-gender-${t + 1}`).value = e.gender ?? "M"),
                (document.querySelector(`#passenger-berth-${t + 1}`).value = e.berth ?? ""),
                (document.querySelector(`#passenger-food-${t + 1}`).value = e.food ?? ""),
                (document.querySelector(`#passengerchildberth${t + 1}`).checked = e.passengerchildberth ?? !1);
            }), e.infant_details.forEach((e, t) => {
                (document.querySelector(`#Infant-name-${t + 1}`).value = e.name ?? ""),
                (document.querySelector(`#Infant-age-${t + 1}`).value = e.age ?? "0"),
                (document.querySelector(`#Infant-gender-${t + 1}`).value = e.gender ?? "M");
            }),
            e.other_preferences?.CaptchaSubmitMode && (document.querySelector("#CaptchaSubmitMode-" + ("A" === e.other_preferences?.CaptchaSubmitMode ? 1 : 2)).checked = !0),
            e.travel_preferences?.travelInsuranceOpted && (document.querySelector("#travelInsuranceOpted-" + ("yes" === e.travel_preferences?.travelInsuranceOpted ? 1 : 2)).checked = !0),
            e.travel_preferences.prefcoach && (document.querySelector("#prefcoach").value = e.travel_preferences.prefcoach ?? ""),
            e.travel_preferences.reservationchoice && (document.querySelector("#reservationchoice").value = e.travel_preferences.reservationchoice ?? "");
            try{
                e.travel_preferences?.AvailabilityCheck ? (document.querySelector( "#AvailabilityCheck-" + ("A" === e.travel_preferences?.AvailabilityCheck ? 1 : "M" === e.travel_preferences?.AvailabilityCheck ? 2 : "I" === e.travel_preferences?.AvailabilityCheck ? 3 : 1) ).checked = !0) : (
                    console.log( "Load user data - set availability A - if not defined" ),
                    chrome.storage.local.set({
                        travel_preferences: {
                            AvailabilityCheck: "A"
                        }
                    }, () => {
                        console.log("set AvailabilityCheck A");
                    }));
            }
            catch {
                console.log("error getting availability check");
            }
            Object.keys(e.other_preferences).length > 0 && (
                (document.querySelector("#autoLogin").checked = e.other_preferences.autoLogin ?? !1),
                (document.querySelector("#bookInPopup").checked = e.incognitoWindows.bookInPopup ?? !1),
                (document.querySelector("#noFood").checked = e.other_preferences.noFood ?? !1),
                (document.querySelector("#autoUpgradation").checked = e.other_preferences.autoUpgradation ?? !1),
                (document.querySelector("#confirmberths").checked = e.other_preferences.confirmberths ?? !1),
                (document.querySelector("#racallowed").checked = e.other_preferences.racallowed ?? !1),
                (document.querySelector("#acbooktime").value = e.other_preferences.acbooktime),
                (document.querySelector("#slbooktime").value = e.other_preferences.slbooktime),
                e.other_preferences.hasOwnProperty("gnbooktime") ? (document.querySelector("#gnbooktime").value = e.other_preferences.gnbooktime) : (
                    console.log("Load user data - set GN book time - if not defined"),
                    chrome.storage.local.set({
                        other_preferences: {
                            gnbooktime: "08:00:00"
                        }
                    }, () => {
                        console.log("set gnbooktime");
                    }),
                    (document.querySelector("#gnbooktime").value = "08:00:00")
                ),
                (document.querySelector("#mobileNumber").value = e.other_preferences.mobileNumber),
                (document.querySelector("#paymentmethod").value = e.other_preferences.paymentmethod),
                (document.querySelector("#backupPaymentMethod").value = e.other_preferences.backup_payment_method),
                (document.querySelector("#autoCaptcha").checked = e.other_preferences.autoCaptcha ?? !1),
                (document.querySelector("#psgManual").checked = e.other_preferences.psgManual ?? !1),
                (document.querySelector("#paymentManual").checked = e.other_preferences.paymentManual ?? !1)
            ),
            Object.keys(e.vpa).length > 0 && "" !== e.vpa.vpa && (
            (document.querySelector("#vpa").hidden = !1),
            (document.querySelector("#vpa").value = e.vpa.vpa)),
            ("DBTCRD" != e.other_preferences.paymentmethod && "DBTCRDI" != e.other_preferences.paymentmethod) || (document.getElementById("carddetails").hidden = !1),
            (document.querySelector("#amazon_id").value = e.other_preferences.amazonUsername),
            (document.querySelector("#amazon_pass").value = e.other_preferences.amazonPassword),
            (document.querySelector("#cardnumber").value = e.other_preferences.cardnumber),
            (document.querySelector("#cardexpiry").value = e.other_preferences.cardexpiry),
            (document.querySelector("#cardcvv").value = e.other_preferences.cardcvv),
            (document.querySelector("#cardholder").value = e.other_preferences.cardholder),
            (document.querySelector("#cardtype").value = e.other_preferences.cardtype),
            (document.querySelector("#staticpassword").value = e.other_preferences.staticpassword),
            (finalData = e);
        }
    });
}
function getMsg(e, t){
    return{
        msg: {
            type: e, data: t
        },
        sender: "popup",
        id: "irctc"
    };
}
function saveForm() {
    "" != document.getElementById("irctc-login").value && "" != document.getElementById("irctc-password").value ? modifyUserData() : alert("Please Enter IRCTC Username and Password !");
}
function clearData() {
    if(confirm("Do you want to clear all saved data ?")){
        chrome.storage.local.clear();
        window.location.reload(true);
    }
}
function renderStatus(statusData) {
    const container = document.getElementById("statusContainer");
    container.innerHTML = "";
    const allTabs = Object.keys(statusData);
    if (allTabs.length === 0) {
        container.textContent = "No status updates yet.";
        return;
    }
    allTabs.forEach(tabId => {
        const tabBox = document.createElement("div");
        tabBox.className = "tab-box";
        tabBox.style.cssText = `border: 1px solid #ccc;padding: 10px;margin-bottom: 10px;border-radius: 5px;background: #fafafa;`;
        const tabHeader = document.createElement("h4");
        tabHeader.innerHTML = `Tab ID: ${tabId}`;
        tabHeader.style.cssText = `margin: 0 0 10px 0;padding: 0;font-size: 16px;font-weight: 900;`;
        tabBox.appendChild(tabHeader);
        const updates = statusData[tabId];
        updates.slice(-500).forEach(update => {
            const div = document.createElement("div");
            div.className = "status-item";
            div.style.cssText = `margin: 3px 0;font-size: 14px;`;
            div.innerHTML = `<span class="time" style="font-weight:900;">[${update.data.time}]</span> ➜ ${update.data.status}`;
            tabBox.appendChild(div);
        });
        container.appendChild(tabBox);
    });
}
setupScrollWatcher();
let autoScrollEnabled = true;
function setupScrollWatcher() {
    window.addEventListener("scroll", () => {
        const scrollTop = window.scrollY;
        const windowHeight = window.innerHeight;
        const scrollHeight = document.body.scrollHeight;
        const distanceFromBottom = scrollHeight - (scrollTop + windowHeight);
        if (distanceFromBottom > 50) {
            // Disable auto-scroll
            if (autoScrollEnabled) {
                autoScrollEnabled = false;
                console.log("⏸️ Auto-scroll paused (user scrolled up)");
            }
        } else {
            // Enable auto-scroll again when near bottom
            if (!autoScrollEnabled) {
                autoScrollEnabled = true;
                console.log("▶️ Auto-scroll resumed (back to bottom)");
            }
        }
    });
}
function setupAutoScroll() {
    const observer = new MutationObserver(() => {
        if (autoScrollEnabled) {
            window.scrollTo({
                top: document.body.scrollHeight,
                behavior: "smooth"
            });
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
}
loadStatuses();
function loadStatuses() {
    chrome.runtime.sendMessage({
        msg: {
            type: "get_status_updates", data: {}
        },
        sender: "popup_script",
        id: "irctc"
    }, response => {
            if (response) renderStatus(response);
            else console.warn("❌ No response from background");
        }
    );
}
// 🟢 Also listen for chrome.storage changes (instant update)
chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.status_updates) {
        renderStatus(changes.status_updates.newValue || {});
        chrome.runtime.sendMessage({action: "manual-warmup"});
    }
});
chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "warmup-finished") {
        document.getElementById("lastTime").innerText = new Date().toLocaleTimeString();
        updateLogs(msg.logs);
    }
});
function updateLogs(logs) {
    const box = document.getElementById("logs");
    box.innerHTML = logs.map(l => `<div>• ${l}</div>`).join("");
}

function startScript() {
  chrome.extension.isAllowedIncognitoAccess((allowed) => {
    if (document.querySelector("#bookInPopup")?.checked) {
      if (!allowed) {
        alert("Allow in Incognito OFF hai.\nExtension details mein ise ON karein. Phir try karein.");
        chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` });
        return;
      }
    }
    chrome.runtime.sendMessage(
      getMsg("activate_script", finalData),
      (response) => {
        if (chrome.runtime.lastError) {
          console.error("Message Error:", chrome.runtime.lastError.message);
          return;
        }
        console.log("activate_script response:", response);
        setupAutoScroll();
      }
    );
  });
}


const $ = id => document.getElementById(id);
const STORAGE_LIST = "proxyList";
const STORAGE_ACTIVE = "activeProxyId";
const buttons = ["addProxy", "testProxy", "disableProxy"];
let proxies = [];
let selectedId = null;
function showStatus(message, result='') {
  if(message == '') return;
  const status = $("proxyStatus");
  status.textContent = message;
  if (result === 'success') {
    status.style.color = 'green';
  } else if (result === 'error') {
    status.style.color = 'red';
  } else if (result === 'wait') {
    status.style.color = 'purple';
  } else {
    status.style.color = '#000';
  }
  latlonip();
}
function setBusy(busy) {
  buttons.forEach(id => {$(id).disabled = busy;});
  $("proxyLine").disabled = busy;
  document.querySelectorAll(".proxy-input, .proxy-radio, .remove-proxy").forEach(el => {el.disabled = busy;});
}
function makeId() {
  return "proxy-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}
function sendBackground(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, response => {
      if (chrome.runtime.lastError) {
        return reject(new Error(chrome.runtime.lastError.message));
      }
      if (!response) {
        return reject(new Error("Background se response nahi mila."));
      }
      resolve(response);
    });
  });
}
function saveList() {
  return new Promise((resolve, reject) => {
    const listToSave = Array.isArray(proxies)
      ? [...proxies]
      : [];
    if (listToSave.length === 0) {
      selectedId = null;
    }
    if (
      selectedId !== null &&
      !listToSave.some(proxy => proxy.id === selectedId)
    ) {
      selectedId = null;
    }
    chrome.storage.local.set(
      {
        [STORAGE_LIST]: listToSave,
        [STORAGE_ACTIVE]: selectedId
      },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      }
    );
  });
}
function selectedProxy() {
  return proxies.find(proxy => proxy.id === selectedId) || null;
}
// Duplicate proxy ko host/IP ke basis par pehchano.
function normalizeProxyHost(host) {
  return String(host || "").trim().toLowerCase();
}
function proxyAlreadyExists(host) {
  const normalizedHost = normalizeProxyHost(host);
  return proxies.some(proxy => normalizeProxyHost(proxy.host) === normalizedHost);
}
function parseProxyLine() {
  const line = $("proxyLine").value.trim();
  const parts = line.split(":");
  if (
    parts.length < 4 ||
    parts.slice(0, 3).some(part => !part.trim()) ||
    !parts.slice(3).join(":").length
  ) {
    throw new Error("Format: IP:PORT:USERNAME:PASSWORD");
  }
  const host = parts[0].trim();
  const portText = parts[1].trim();
  const port = Number(portText);
  const username = parts[2].trim();
  const password = parts.slice(3).join(":").trim();
  if (!host || !username || !password) {
    throw new Error(
      "IP/host, username aur password khali nahi ho sakte."
    );
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Port 1 se 65535 ke beech hona chahiye.");
  }
  if (
    /[\s/@]/.test(host) ||
    host.includes("://") ||
    host.includes(":")
  ) {
    throw new Error(
      "IP/host format check karo. Scheme ya port host ke andar mat likho."
    );
  }
  return {
    id: makeId(),
    host,
    port,
    username,
    password
  };
}
function render() {
  let container = $("proxyRows");
  if (!container) {
    container = document.createElement("div");
    container.id = "proxyRows";
    const anchor = $("proxyLine")?.parentElement;
    (anchor || document.body).append(container);
  }
  container.classList.add("proxy-list");
  container.style.cssText = "display:flex;flex-direction:column;align-items:start;" + "width:100%;justify-content:center;gap:8px;margin-top:8px;";
  container.replaceChildren();
  proxies.forEach(proxy => {
    const item = document.createElement("div");
    item.className = "proxy-item";
    item.style.cssText = "width:100%;display:flex;flex-direction:row;align-items:center;" + "justify-content:center;gap:10px;padding:9px 10px;" + "border:1px solid #d6d6d6;border-radius:8px;" + "background:var(--proxy-item-bg,#fff);";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "selectedProxy";
    radio.className = "proxy-radio";
    radio.checked = proxy.id === selectedId;
    radio.title = "Verify and select " + (proxy.host || "proxy");
    radio.setAttribute("aria-label", "Select proxy " + (proxy.host || ""));
    const ipLabel = document.createElement("label");
    ipLabel.className = "proxy-ip-label";
    ipLabel.textContent = String(proxy.host || "");
    ipLabel.style.cssText = "font-weight:600;cursor:pointer;";
    // Same selected IP par dobara click karne se verify nahi hoga.
    ipLabel.addEventListener("click", event => {
      if (selectedId === proxy.id) {
        event.preventDefault();
        return;
      }
      radio.checked = true;
      radio.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const result = document.createElement("small");
    result.className = "proxy-row-status";
    result.style.cssText = "flex:1 1 120px;white-space:normal;font-size:11px;";
    if (proxy.lastStatus === "working") {
      result.style.color = "green";
      result.textContent = "Working";
    } else if (proxy.lastStatus === "failed") {
      result.style.color = "#c62828";
      result.textContent = "Failed: " + (proxy.lastMessage || "Verification failed");
    } else {
      result.style.color = "#666";
      result.textContent = "Not Working";
    }
    radio.addEventListener("change", async () => {
      if (!radio.checked) return;
      // Radio par same proxy dobara select ho to stop.
      if (selectedId === proxy.id) return;
      selectedId = proxy.id;
      setBusy(true);
      try {
        await saveList();
        showStatus("Selected proxy verify ho raha hai: " + (proxy.host || ""), 'wait');
        const checked = await sendBackground({action: "TEST_PROXY", proxy: validateProxy(proxy)});
        proxy.lastStatus = checked.ok ? "working" : "failed";
        proxy.lastMessage = checked.message || (checked.ok ? "Proxy working." : "Proxy verification failed.");
        proxy.lastIP = checked.ip || "";
        proxy.lastChecked = new Date().toISOString();
        await saveList();
        render();
        showStatus((checked.ok ? "Proxy successfully working: " : "Proxy verification failed: ") + (proxy.host || "") + (proxy.lastMessage ? "\n" + proxy.lastMessage : "") + (proxy.lastIP ? "\nExternal IP: " + proxy.lastIP : ""), checked.ok ? "success" : "error");
      } catch (error) {
        proxy.lastStatus = "failed";
        proxy.lastMessage = error.message || "Verification failed";
        try {
          await saveList();
        } catch (_) {}
        render();
        showStatus("ERROR: " + error.message, 'error');
      } finally {
        setBusy(false);
      }
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-proxy";
    remove.textContent = "❌";
    remove.title = "Remove proxy " + String(proxy.host || "");
    remove.setAttribute(
      "aria-label",
      "Remove proxy " + String(proxy.host || "")
    );
    remove.style.cssText = "text-overflow:ellipsis;white-space:nowrap;";
    remove.addEventListener("click", async () => {
      const previousProxies = [...proxies];
      const previousSelectedId = selectedId;
      proxies = proxies.filter(entry => entry.id !== proxy.id);
      if (selectedId === proxy.id) {
        selectedId = proxies[0]?.id || null;
      }
      try {
        await saveList();
        render();
        showStatus(proxies.length === 0? "All proxies successfully removed." : "Proxy successfully removed.", proxies.length === 0? 'green':'error');
      } catch (error) {
        proxies = previousProxies;
        selectedId = previousSelectedId;
        render();
        showStatus("Save error: " + error.message, 'error');
      }
    });
    item.append(radio, ipLabel, result, remove);
    container.append(item);
  });
}
function validateProxy(proxy) {
  if (!proxy) {
    throw new Error("Pehle proxy select karo.");
  }
  const host = String(proxy.host || "").trim();
  const portText = String(proxy.port ?? "").trim();
  const port = Number(portText);
  const username = String(proxy.username || "").trim();
  const password = String(proxy.password || "");
  if (!host || !portText || !username || !password) {
    throw new Error(
      "IP/host, port, username aur password sab bharna zaroori hai."
    );
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Port 1 se 65535 ke beech hona chahiye.");
  }
  if (
    /[\s/@]/.test(host) ||
    host.includes("://") ||
    host.includes(":")
  ) {
    throw new Error(
      "IP/host format check karo. Scheme ya port mat likho."
    );
  }
  return {
    id: proxy.id,
    host,
    port,
    username,
    password
  };
}
// Add proxy only after a successful connection test.
$("addProxy").addEventListener("click", async () => {
  if (buttons.some(id => $(id).disabled)) return;
  const previousProxies = [...proxies];
  const previousSelectedId = selectedId;
  try {
    const proxy = parseProxyLine();
    // IMPORTANT: verification se pehle duplicate check.
    if (proxyAlreadyExists(proxy.host)) {
      throw new Error("Ye IP/host pehle se proxy list mein add hai: " + proxy.host);
    }
    setBusy(true);
    showStatus("New proxy verifing, Please wait...", 'wait');
    const result = await sendBackground({action: "TEST_PROXY", proxy});
    if (!result.ok) {
      await sendBackground({ action: "DISABLE_PROXY" }).catch(() => {});
      await saveList();
      throw new Error(result.message || "Proxy working nahi hai.");
    }
    // Verification ke dauran list badli ho to dobara duplicate check.
    if (proxyAlreadyExists(proxy.host)) {
      await sendBackground({ action: "DISABLE_PROXY" }).catch(() => {});
      throw new Error("Ye IP/host pehle se proxy list mein add hai: " + proxy.host);
    }
    proxy.lastStatus = "working";
    proxy.lastMessage = result.message || "Proxy working.";
    proxy.lastIP = result.ip || "";
    proxy.lastChecked = new Date().toISOString();
    proxies.push(proxy);
    selectedId = proxy.id;
    try {
      await saveList();
    } catch (error) {
      proxies = previousProxies;
      selectedId = previousSelectedId;
      await sendBackground({ action: "DISABLE_PROXY" }).catch(() => {});
      throw error;
    }
    render();
    $("proxyLine").value = "";
    showStatus("SUCCESS: Proxy working hai aur list mein add ho gaya." + (proxy.lastIP ? "\nExternal IP: " + proxy.lastIP : ""), 'success');
    $("proxyLine").focus();
  } catch (error) {
    showStatus("ERROR: " + error.message, 'error');
    $("proxyLine").focus();
  } finally {
    setBusy(false);
  }
});
$("proxyLine").addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    $("addProxy").click();
  }
});
// Verify & Apply Selected
$("testProxy").addEventListener("click", async () => {
  if (buttons.some(id => $(id).disabled)) return;
  setBusy(true);
  const proxy = selectedProxy();
  try {
    if (!proxy) throw new Error("Pehle proxy select karo.");
    showStatus("Selected proxy verify ho raha hai: " + (proxy.host || ""), 'wait');
    const result = await sendBackground({action: "TEST_PROXY", proxy: validateProxy(proxy)});
    proxy.lastStatus = result.ok ? "working" : "failed";
    proxy.lastMessage = result.message || (result.ok ? "Proxy working." : "Proxy failed.");
    proxy.lastIP = result.ip || "";
    proxy.lastChecked = new Date().toISOString();
    await saveList();
    render();
    showStatus((result.ok ? "SUCCESS: " : "ERROR: ") + proxy.lastMessage + (proxy.lastIP ? "\nExternal IP: " + proxy.lastIP : ""), result.ok ? 'success' : 'error');
    if (!result.ok) {
      await sendBackground({ action: "CLEAR_PROXY_SETTINGS" }).catch(() => {});
    }
  } catch (error) {
    showStatus("ERROR: " + error.message, 'error');
  } finally {
    setBusy(false);
  }
});
// Disable proxy without deleting saved proxies
$("disableProxy").addEventListener("click", async () => {
  if (buttons.some(id => $(id).disabled)) return;
  setBusy(true);
  const previousSelectedId = selectedId;
  try {
    showStatus("Extension proxy override clear ho raha hai...", 'wait');
    const result = await sendBackground({action: "DISABLE_PROXY"});
    selectedId = null;
    try {
      await saveList();
    } catch (error) {
      selectedId = previousSelectedId;
      throw error;
    }
    render();
    showStatus(result.message || "Done. Saved proxy list ko rakha gaya hai; koi proxy selected nahi hai.");
  } catch (error) {
    render();
    showStatus("ERROR: " + error.message, 'error');
  } finally {
    setBusy(false);
  }
});
// Load saved proxies.
// IMPORTANT: proxyForm fallback intentionally removed.
chrome.storage.local.get(
  [STORAGE_LIST, STORAGE_ACTIVE],
  async data => {
    proxies = Array.isArray(data[STORAGE_LIST]) ? data[STORAGE_LIST] : [];
    selectedId = proxies.some(proxy => proxy.id === data[STORAGE_ACTIVE]) ? data[STORAGE_ACTIVE] : null;
    try {
      await saveList();
    } catch (error) {
      showStatus("Save error: " + error.message, 'error');
    }
    render();
    const active = proxies.find(proxy => proxy.id === selectedId);
    if (active?.lastStatus) {
      showStatus("Last Result: " + (active.lastStatus === "working" ? "WORKING" : "FAILED") + (active.lastMessage ? " — " + active.lastMessage : "") + (active.lastIP ? "\nExternal IP: " + active.lastIP : ""), active.lastStatus === "working" ? 'success':'error');
    } else if (selectedId) {
      showStatus("Saved proxy selected hai. Abhi verification result saved nahi hai.", 'error');
    } else {
      showStatus("Koi proxy selected nahi hai. System IP use hoga.");
    }
  }
);
async function connectWithBg() {
  const loader = document.getElementById("loader");
  loader?.classList.add("fa", "fa-spinner", "fa-spin");
  try {
    const data = await new Promise((resolve, reject) => {
      chrome.storage.local.get(
        [STORAGE_LIST, STORAGE_ACTIVE],
        result => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else {
            resolve(result);
          }
        }
      );
    });
    const savedProxies = Array.isArray(data[STORAGE_LIST])? data[STORAGE_LIST] : [];
    const activeId = savedProxies.some(proxy => proxy.id === data[STORAGE_ACTIVE]) ? data[STORAGE_ACTIVE] : null;
    const proxy = savedProxies.find(item => item.id === activeId) || null;
    // Verify/reset proxy before startScript creates an IRCTC tab/window.
    if (proxy) {
      showStatus("Book Now: Selected proxy verify ho raha hai...", 'wait');
      const result = await sendBackground({action: "TEST_PROXY", proxy: validateProxy(proxy)});
      proxy.lastStatus = result.ok ? "working" : "failed";
      proxy.lastMessage = result.message || (result.ok ? "Proxy working." : "Proxy failed.");
      proxy.lastIP = result.ip || "";
      proxy.lastChecked = new Date().toISOString();
      await new Promise((resolve, reject) => {
        chrome.storage.local.set(
          {[STORAGE_LIST]: savedProxies},
          () => {
            chrome.runtime.lastError? reject(new Error(chrome.runtime.lastError.message)) : resolve();
          }
        );
      });
      proxies = savedProxies;
      selectedId = activeId;
      render();
      if (!result.ok) {
        await sendBackground({action: "CLEAR_PROXY_SETTINGS"}).catch(() => {});
        showStatus("BOOKING ROK DI GAYI: Proxy fail hua. IRCTC tab create nahi hua.\n" + proxy.lastMessage, 'error');
        alert("Proxy working nahi hai. IRCTC tab create nahi kiya gaya.\n\n" + proxy.lastMessage, 'error');
        return;
      }
      showStatus("Proxy working hai. Ab IRCTC tab open ho raha hai." + (result.ip ? "\nExternal IP: " + result.ip : ""), 'success');
    } else {
      const reset = await sendBackground({ action: "DISABLE_PROXY" });
      if (!reset.ok) {
        throw new Error(reset.message || "Proxy reset nahi ho saka.");
      }
      showStatus("Koi proxy selected nahi hai. System IP par IRCTC open ho raha hai.");
    }
    const ipExists = savedProxies.some(item => normalizeProxyHost(item.host) === normalizeProxyHost(cur_ip));
    let shouldStart = false;
    if (getUserStatus || ipExists) {
      if (getValidity) {
        await new Promise((resolve, reject) => {
          chrome.storage.local.set({ plan: "A" }, () => {
            chrome.runtime.lastError? reject(new Error(chrome.runtime.lastError.message)) : resolve();});
        });
        shouldStart = true;
      } else {
        await new Promise((resolve, reject) => {
          chrome.storage.local.set({ plan: "I" }, () => {
            chrome.runtime.lastError? reject(new Error(chrome.runtime.lastError.message)) : resolve();});
        });
        shouldStart = confirm("Plan Expired ! Only demo booking will be allowed.\n" + "Do you want to continue?");
      }
    } else {
      await new Promise((resolve, reject) => {
        chrome.storage.local.set({ plan: "I" }, () => {
          chrome.runtime.lastError? reject(new Error(chrome.runtime.lastError.message)) : resolve();});
      });
      shouldStart = confirm("The Key is not valid for this System !\n" + "Only demo booking will be allowed.\n\n" + "Do you want to continue?");
    }
    if (shouldStart) startScript();
  } catch (error) {
    console.error("Book Now / proxy verification error:", error);
    showStatus("ERROR: " + error.message, 'error');
    alert("IRCTC tab open nahi hua.\n\n" + error.message);
  } finally {
    loader?.classList.remove("fa", "fa-spinner", "fa-spin");
  }
}

function showirctcpswd() {
    var e = document.getElementById("irctc-password");
    var t = document.getElementById("showirctcpswd");
    e.type === "password" ? (e.type = "text") : (e.type = "password");
    t.innerHTML === 'visibility' ? (t.innerHTML = 'visibility_off'):(t.innerHTML = 'visibility');
}
function showhdfcpass() {
    var e = document.getElementById("staticpassword");
    var t = document.getElementById("showhdfcpass");
    e.type === "password" ? (e.type = "text") : (e.type = "password");
    t.innerHTML === 'visibility' ? (t.innerHTML = 'visibility_off'):(t.innerHTML = 'visibility');
}
function showAmazonPass() {
    var e = document.getElementById("amazon_pass");
    var t = document.getElementById("showAmazonPassword");
    e.type === "password" ? (e.type = "text") : (e.type = "password");
    t.innerHTML === 'visibility' ? (t.innerHTML = 'visibility_off'):(t.innerHTML = 'visibility');
}
fetchStationData().then((e) => {
    autocompleteSourcDstTrain(document.getElementById("from-station-input"), e, "SOURCE" ),
    autocompleteSourcDstTrain(document.getElementById("destination-station-input"), e, "DEST" ),
    autocompleteSourcDstTrain(document.getElementById("boarding-station-input"), e, "BOARDING" );
}),
fetchTrainData().then((e) => {
    autocompleteSourcDstTrain(document.getElementById("train-no"), e, "TRAIN");
}),
window.addEventListener("load", () => {
    loadUserData(),
    document.querySelector("#irctc-login").addEventListener("change", setIRCTCUsername),
    document.querySelector("#irctc-password").addEventListener("change", setIRCTCPassword),
    document.querySelector("#journey-date").addEventListener("change", journeyDateChanged),
    document.querySelector("#journey-class-input").addEventListener("change", setJourneyClass),
    document.querySelector("#quota-input").addEventListener("change", setQuota),
    document.querySelector("#fare-amount").addEventListener("change", setFare),
    document.querySelector("#train-no").addEventListener("change", setTrainNumber);
    for (let e = 0;e < 6;e++)
        document.querySelector(`#passenger-name-${e + 1}`).addEventListener("change", (t) => setPassengerDetails(t, e, "passenger")),
        document.querySelector(`#age-${e + 1}`).addEventListener("change", (t) => setPassengerDetails(t, e, "passenger")),
        document.querySelector(`#passenger-gender-${e + 1}`).addEventListener("change", (t) => setPassengerDetails(t, e, "passenger")),
        document.querySelector(`#passenger-berth-${e + 1}`).addEventListener("change", (t) => setPassengerDetails(t, e, "passenger")),
        document.querySelector(`#passenger-food-${e + 1}`).addEventListener("change", (t) => setPassengerDetails(t, e, "passenger")),
        document.querySelector(`#passengerchildberth${e + 1}`).addEventListener("change", (t) => setPassengerDetails(t, e, "passenger") );
        for (let e = 0;e < 2;e++)
            document.querySelector(`#Infant-name-${e + 1}`).addEventListener("change", (t) => setInfantDetails(t, e, "infant")),
            document.querySelector(`#Infant-age-${e + 1}`).addEventListener("change", (t) => setInfantDetails(t, e, "infant")),
            document.querySelector(`#Infant-gender-${e + 1}`).addEventListener("change", (t) => setInfantDetails(t, e, "infant"));
            document.querySelector("#autoCaptcha").addEventListener("change", setAutoCaptcha),
            document.querySelector("#psgManual").addEventListener("change", setAutoCaptcha),
            document.querySelector("#paymentManual").addEventListener("change", setAutoCaptcha),
            document.querySelector("#autoLogin").addEventListener("change", setOtherPreferences),
            document.querySelector("#bookInPopup").addEventListener("change", setPopupWindow),
            document.querySelector("#noFood").addEventListener("change", setOtherPreferences),
            document.querySelector("#autoUpgradation").addEventListener("change", setOtherPreferences),
            document.querySelector("#confirmberths").addEventListener("change", setOtherPreferences),
            document.querySelector("#racallowed").addEventListener("change", setOtherPreferences),
            document.querySelector("#vpa").addEventListener("change", setOtherPreferencesVpa),
            document.querySelector("#amazon_id").addEventListener("change", setAmazonUsername),
            document.querySelector("#amazon_pass").addEventListener("change", setAmazonpassword);
            const e = document.querySelector("#cardnumber");
            e.addEventListener("keyup", () => {
                let t = e.value;
                (t = t.replace(/\s/g, "")),
                Number(t) && (
                    (t = t.match(/.{1,4}/g)),
                    (t = t.join(" ")), (e.value = t),
                    (finalData.other_preferences.cardnumber = e.value)
                );
            }),
            document.querySelector("#cardexpiry").addEventListener("change", setCardDetails),
            document.querySelector("#cardcvv").addEventListener("change", setCardDetails),
            document.querySelector("#cardholder").addEventListener("change", setCardDetails),
            document.querySelector("#paymentMethod").addEventListener("change", setpaymentMethod),
            document.querySelector("#backupPaymentMethod").addEventListener("change", setBackupPaymentMethod),
            document.querySelector("#CaptchaSubmitMode-1").addEventListener("change", setCaptchaSubmitMode),
            document.querySelector("#CaptchaSubmitMode-2").addEventListener("change", setCaptchaSubmitMode),
            document.querySelector("#cardtype").addEventListener("change", setcardtype),
            document.querySelector("#slbooktime").addEventListener("change", setOtherPreferencesbooktime),
            document.querySelector("#acbooktime").addEventListener("change", setOtherPreferencesbooktime),
            document.querySelector("#gnbooktime").addEventListener("change", setOtherPreferencesbooktime),
            document.querySelector("#mobileNumber").addEventListener("change", setMobileNumber),
            document.querySelector("#travelInsuranceOpted-1").addEventListener("change", setTravelPreferences),
            document.querySelector("#travelInsuranceOpted-2").addEventListener("change", setTravelPreferences),
            document.querySelector("#AvailabilityCheck-1").addEventListener("change", setAvailabilyCheck),
            document.querySelector("#AvailabilityCheck-2").addEventListener("change", setAvailabilyCheck),
            document.querySelector("#AvailabilityCheck-3").addEventListener("change", setAvailabilyCheck),
            document.querySelector("#staticpassword").addEventListener("change", setStaticPassword),
            document.querySelector("#showirctcpswd").addEventListener("click", showirctcpswd),
            document.querySelector("#showhdfcpass").addEventListener("click", showhdfcpass),
            document.querySelector("#showAmazonPassword").addEventListener("click", showAmazonPass),
            document.querySelector("#reservationchoice").addEventListener("change", setTravelPreferences),
            document.querySelector("#prefcoach").addEventListener("change", setTravelPreferences),
            document.querySelector("#submit-btn").addEventListener("click", saveForm),
            document.querySelector("#clear-btn").addEventListener("click", () => {
                clearData();
            }),
            document.querySelector("#connect-btn").addEventListener("click", connectWithBg);
});
document.getElementById("openPopupTab").addEventListener("click", () => {
    chrome.tabs.create({
        url: chrome.runtime.getURL("default.html")
    });
});
document.addEventListener("DOMContentLoaded", () => {
//   chrome.storage.local.get('trainSearchQuery', result => {
//     if (result.trainSearchQuery) {
//       const {
//         from: source,
//         to: destination,
//         date: journey
//       } = result.trainSearchQuery;
//       document.getElementById("title").innerText = "Results for " + source + " to " + destination;
//       fetchTrainListFromEtrainInfo(source, destination, journey);
//     }
//   });
  const e = document.querySelector("#search-trains-btn");
  if (e) {
    e.onclick = () => {
      console.log("Search button clicked. Preparing to open new window.");
      const source = document.querySelector('#from-station-input').value;
      const destination = document.querySelector('#destination-station-input').value;
      const journey = document.querySelector("#journey-date").value;
      if(!source || !destination || !journey){
        alert("Please fill Source and Destination fields first!");
        return;
      }
      fetchTrainListFromEtrainInfo(source, destination, journey);
      const data = {
        'from': source,
        'to': destination,
        'date': journey
      };
      chrome.storage.local.set({
        'trainSearchQuery': data
      });
    };
  }
  const table = document.querySelector('#results-table');
  table.addEventListener("click", function (e) {
    if (e.target && e.target.classList.contains("class-selector")) {
        const train_no = e.target.dataset.trainNumber;
        const train_name = e.target.dataset.trainName;
        const result = train_no+" - "+train_name;
        const source_code = e.target.dataset.sourceCode;
        const destination_code = e.target.dataset.destinationCode;
        const class_code = e.target.dataset.classCode;
        document.querySelector('#train-no').value = result;
        document.querySelector('#journey-class-input').value = class_code;
        finalData.journey_details["train-no"] = result;
        finalData.journey_details.class = class_code;
        fetch('stationlist.json').then(response => response.json()).then(data => {
            const source = data.find(station => station.code === source_code).name+' - '+source_code;
            const destination = data.find(station => station.code === destination_code).name+' - '+destination_code;
            document.querySelector('#from-station-input').value=source;
            document.querySelector('#destination-station-input').value=destination;
            finalData.journey_details.from = source;
            finalData.journey_details.destination = destination;
        }).catch(error => console.log("Error: ", error));
        document.querySelector('#results-container').style.display='none';
        document.body.style.overflowY='auto';
        // chrome.runtime.sendMessage({
        //   'type': "TRAIN_SELECTED",
        //   'payload': {
        //     'trainNo': result,
        //     'trainClass': class_code,
        //     'source': source_code,
        //     'destination': destination_code
        //   }
        // }, () => {
        //   window.close();
        // });
    }
  });
});
function getStationNameAndCode(e) {
  let train = e.trim().match(/^(.*)\s+-\s+([A-Z]{2,5})$/);
  if (train) {
    return {
      'name': train[1].trim(),
      'code': train[2]
    };
  }
  return {
    'name': e.trim(),
    'code': ''
  };
}
function fetchTrainListFromEtrainInfo(f, t, d) {
  const table = document.querySelector('#results-table');
  const tbodyToRemove = table.querySelector('tbody');
  if (tbodyToRemove) {
    table.removeChild(tbodyToRemove);
  }
  document.querySelector('#results-container').style.display='block';
  document.body.style.overflow = 'hidden';
  let source = getStationNameAndCode(f);
  let destination = getStationNameAndCode(t);
  if (!source.code || !destination.code) {
    document.querySelector("#results-table").innerHTML = "<tr><th>Invalid station format.</th></tr>";
    return;
  }
  let journeyDate = d.replace(/-/g, '');
    let link = "https://m.etrain.info/trains/"+source.name.replace(/\s+/g, "-")+"-"+source.code+"-to-"+destination.name.replace(/\s+/g, "-")+'-'+destination.code+"?date="+journeyDate;
    chrome.runtime.sendMessage({
        type: "FETCH_TRAIN_LIST",
        url: link,
        sender: "content_script",
        id: "irctc"
    },
    (result) => {
        if (result && result.success) {
        parseAndDisplayHTMLForEtrainInfo(result.data, d);
        } else {
        document.querySelector("#results-table").innerHTML =
            "<tr><th>Failed to fetch results.</th></tr>";
        }
    });

//   let journeyDate = d.replace(/-/g, '');
//   let link = "https://m.etrain.info/trains/"+source.name.replace(/\s+/g, '-')+'-'+source.code+'-to-'+destination.name.replace(/\s+/g, '-')+'-'+destination.code+"?date="+journeyDate;
//   chrome.runtime.sendMessage({
//     'type': "FETCH_TRAIN_LIST",
//     'url': link
//   }, result => {
//     if (result && result.success) {
//       parseAndDisplayHTMLForEtrainInfo(result.data, d);
//     } else {
//       document.querySelector("#results-table").innerHTML = "<tr><th>Failed to fetch results.</th></tr>";
//     }
//   });
}
function parseAndDisplayHTMLForEtrainInfo(e, t) {
  const table = document.querySelector("#results-table");
  try {
    const d = new Date(t);
    const c = d.getUTCDay();
    let tab = new DOMParser().parseFromString(e, "text/html");
    let tableData = tab.querySelectorAll(".myTable.data tbody tr[data-train]");
    let train_list = "<thead><tr><th rowspan='2'>S.N.</th><th rowspan='2'>Train No.</th><th rowspan='2'>Train Name</th><th rowspan='2'>From</th><th rowspan='2'>Depart</th><th rowspan='2'>To</th><th rowspan='2'>Arrival</th><th rowspan='2'>Travel</th><th rowspan='2'>Type</th><th colspan='7'>Running Days</th><th rowspan='2'>Classes</th></tr><tr><th>S</th><th>M</th><th>T</th><th>W</th><th>T</th><th>F</th><th>S</th></tr></thead><tbody>";
    let i = 0;
    tableData.forEach(data => {
      const train_data = JSON.parse(data.getAttribute("data-train"));
      const n = train_data.dy || '0000000';
      if (n[c] === '1') {
        i++;
        const {
          num: train_no,
          name: train_name,
          s: source,
          st: source_time,
          d: destination,
          dt: destination_time,
          tt: travel_time,
          typ: type,
          dy: runing_day
        } = train_data;
        let runingDay = '';
        for(j=0;j<runing_day.length;j++){
            runingDay += (runing_day.charAt(j)==1)?'<td>Y</td>':'<td style="opacity:0.3;">X</td>';
        }
        let a = Array.from(data.querySelectorAll("td:last-child a.cavlink")).map(k => {
        const c_code = k.innerText.trim();
        return "<button class='class-selector' data-train-number='" + train_no + "' data-train-name='" + train_name + "' data-class-code='" + c_code + "' data-source-code='" + source + "' data-destination-code='" + destination + "'>" + c_code + "</button>";
        }).join('');
        if(a){
            train_list += '<tr><td style="font-weight:bold;text-align:center;">'+i+'</td><td>' + train_no + "</td><td>" + train_name + "</td><td>" + source + "</td><td>" + source_time + '</td><td>' + destination + "</td><td>" + destination_time + "</td><td>" + travel_time + "</td><td style='text-transform:uppercase;'>" + type + "</td>"+runingDay+"<td>" + a + '</td></tr>';
        }
      }
    });
    train_list += "</tbody>";
    table.innerHTML = i > 0 ? train_list : "<tr><th>Any trains not found ! Please check details and try again...</th></tr>";
  }
  catch (e) {
    table.innerHTML = "<tr><th>Error parsing results.</th></tr>";
  }
}
var popupBox = document.querySelector('#results-container');
window.onclick = function(event){
    if(event.target == popupBox){
        popupBox.style.display = "none";
        document.body.style.overflowY='auto';
    }
}
// function getDeviceId() {
//     let deviceId = localStorage.getItem('deviceId');
//     if (!deviceId) {
//         deviceId = crypto.randomUUID(); // Generates a v4 UUID
//         localStorage.setItem('deviceId', deviceId);
//     }
//     return deviceId;
// }
// getDeviceId();
// // var saveData = (function () {
// //     var a = document.createElement("a");
// //     document.body.appendChild(a);
// //     a.style = "display: none";
// //     return function (data, fileName) {
// //         var json = JSON.stringify(data),
// //             blob = new Blob([json], {type: "octet/stream"}),
// //             url = window.URL.createObjectURL(blob);
// //         a.href = url;
// //         a.download = fileName;
// //         a.click();
// //         window.URL.revokeObjectURL(url);
// //     };
// // }());

// // var data = { x: 42, s: "hello, world", d: new Date() },
// //     fileName = "my-download.json";
// // saveData(data, fileName);

// function saveFile(blob, filename) {
//   if (window.navigator.msSaveOrOpenBlob) {
//     window.navigator.msSaveOrOpenBlob(blob, filename);
//   } else {
//     const a = document.createElement('a');
//     document.body.appendChild(a);
//     const url = window.URL.createObjectURL(blob);
//     a.href = url;
//     a.download = filename;
//     a.click();
//     setTimeout(() => {
//       window.URL.revokeObjectURL(url);
//       document.body.removeChild(a);
//     }, 1)
//   }
// }
// // setTimeout(() => {
// //     saveSomeData();
// // }, 1000);
// function saveSomeData() {
//     const obj = [
//         {
//             // id: getDeviceId(),
//             id: 'SA001',
//             ip: cur_ip,
//             lt:lat,
//             lg:lon
//         }
//     ];
//   const blob = new Blob([JSON.stringify(obj, null, 2)], {type: 'application/json'});
//   saveFile(blob, "configuration.json")
// }


function timeStampToDate(timeStamp){  
    var newDate = new Date();
    newDate.setTime(Date.now()+timeStamp);
    date  = addZero(newDate.getDate());
    month = addZero(newDate.getMonth()+1);
    year  = newDate.getFullYear();
    return year+'-'+month+'-'+date;
}
function addZero(i){
    if(i<=9){
        i="0"+i;
    }
    return i;
}
document.querySelector("#extn_name").addEventListener("click", function(){
    if(!getUserStatus){
        const now = new Date(),curDay=now.getDate(),curMonth=now.getMonth()+1,curYear=now.getFullYear(),curHour=now.getHours(),curMin=now.getMinutes(),curSec=now.getSeconds();
        var temp  = document.createElement('input');
        document.body.append(temp);
        temp.value = ('{"id":"SBL", "ip":"'+cur_ip+'", "lt":"'+lat+'", "lg":"'+lon+'", "ex":"'+addZero((curMonth+1))+addZero(curDay)+'115959PM"}');
        temp.select();
        document.execCommand('copy');
        temp.remove();
    }
});
document.getElementById("journey-date").value=timeStampToDate(1000*60*60*24*1.5);
document.getElementById("journey-date").min=timeStampToDate(0);
document.getElementById("journey-date").max=timeStampToDate(1000*60*60*24*65);
window.addEventListener("load", () => {
    setTimeout(() => {
        quotaChange();
        paymentOption();
        availabilityClick();
    }, 1);
});
window.addEventListener("change", () => {
    quotaChange();
    paymentOption();
    availabilityClick();
});
function quotaChange(){
    var quota = document.querySelector("#quota-input").value;
    if(quota=='PT' || quota=='TQ'){
        document.querySelector(".for-general").style.display='none';
        document.querySelector(".infant-details").style.display='none';
    }else{
        document.querySelector(".fare-box").style.display='none';
        document.querySelector(".for-general").style.display='block';
        document.querySelector(".infant-details").style.display='block';
    }
    if(quota=='PT'){
        document.querySelector(".fare-box").style.display='block';
    }else{
        document.querySelector(".fare-box").style.display='none';
    }
}
function availabilityClick(){
    var clickMode = document.querySelector("input[type=radio][name=AvailabilityCheck]:checked").value;
    if(clickMode=='A'){
        document.querySelector(".click-time").style.display='block';
    }else{
        document.querySelector(".click-time").style.display='none';
    }
}
function paymentOption(){
    let paymentMode         = document.querySelector("#paymentMethod").value;
    let backupPaymentMethod = document.querySelector("#backupPaymentMethod").value;
    const upiPayment = document.querySelectorAll('.upi-payment');
    if(paymentMode.includes("UPIID")){
        upiPayment.forEach(element => {
            element.style.display = 'block';
        });
        document.querySelector(".wallet-payment").style.display='none';
        document.querySelector("#carddetails").style.display='none';
    }else if(paymentMode.includes("HDFCDB") || paymentMode.includes("IRCTC_DC")){
        upiPayment.forEach(element => {
            element.style.display = 'none';
        });
        document.querySelector(".wallet-payment").style.display='none';
        document.querySelector("#carddetails").style.display='block';
    }else if(paymentMode.includes("AMZPAY")){
        upiPayment.forEach(element => {
            element.style.display = 'none';
        });
        document.querySelector("#carddetails").style.display='none';
        document.querySelector(".wallet-payment").style.display='block';
    }else{
        upiPayment.forEach(element => {
            element.style.display = 'none';
        });
        document.querySelector(".wallet-payment").style.display='none';
        document.querySelector("#carddetails").style.display='none';
    }
}
randomNumber();
function randomNumber(){
    var mobileNumber = document.getElementById("mobileNumber");
    if(mobileNumber.value==''){
        var character = '6789';
        var firstNumber = '';
        for (i=0 ; firstNumber.length < 1; i++){
            rand = Math.round(Math.random()*10);
            if(firstNumber.indexOf(rand)>-1) continue;
            firstNumber += character.substring(rand, rand+1);
        }
        var characters = '0123456789';
        var lastNumber = '';
        for (i=0 ; lastNumber.length < 9; i++){
            rand = Math.round(Math.random()*10);
            if(lastNumber.indexOf(rand)>-1) continue;
            lastNumber += characters.substring(rand, rand+1);
        }
        mobileNumber.value = firstNumber+lastNumber;
    }else{
        alert(mobileNumber.value);
    }
}
const cnforrac = document.querySelectorAll('input[type="checkbox"][class="cnforrac"]');
cnforrac.forEach(b => b.addEventListener("click", function tick(e) {
  let state = e.target.checked; // save state of changed checkbox
  cnforrac.forEach(b => (b.checked = false, b.dispatchEvent(new Event("input")), b.dispatchEvent(new Event("change")))); // clear all checkboxes
  e.target.checked = state; // restore state of changed checkbox
}));

// Check Internet Connection
let getConnection = '';
function onlineOffline() {
    if (navigator.onLine) {
        getConnection = 'Online';
        document.querySelectorAll('input, button, textarea, select').forEach(el => {el.disabled = false;});
        document.getElementById('connectivity').style.display = 'none';
    } else {
        getConnection = 'Offline';
        document.querySelectorAll('input, button, textarea, select').forEach(el => {el.disabled = true;});
        document.getElementById('connectivity').style.display = 'block';
    }
}
// Run once on page load
onlineOffline();
// Listen for connection changes
window.addEventListener('online', onlineOffline);
window.addEventListener('offline', onlineOffline);

var textArray = [
    "Welcome to SABBOLE|SABBOLE में आपका स्वागत है।",
    "No Issue, No Jhanjhat, Sabse Aasan|SABBOLE एक्सटेंशन सब एक्सटेंशन से आसान है। कोई टिक लगाने की जरुरत नहीं, सिर्फ Data भरें और टिकट बुक करें।",
    "आवश्यक सूचना!|SABBOLE अब सिर्फ बुकिंग के समय से 10 मिनट पहले से 10 मिनट बाद तक ही काम करेगा।",
    "बुकिंग कैप्चा न भरें तो क्या करें।|यदि बुकिंग कैप्चा ना भरे तो उस पेज पर कहीं भी Single Click कर दें फिर भी ना भरे तो Double Click कर दें।",
    "GoLogin से टिकट बुकिंग का रिस्पॉन्स कैसा है?|GoLogin से टिकट बुकिंग का रिस्पॉन्स बहुत ही अच्छा है। आप भी GoLogin से ही बुकिंग करने का प्रयास करें।",
    "GoLogin में उपयोग करने के लिए कौन-सा Payment Gateway सबसे अच्छा रहेगा?|PayTM UPI ID सबसे अच्छा काम करता है। ये सिर्फ GoLogin के लिए ही बनाया है। तो इसलिए इसे ही चुनें।",
    "क्या Backup Payment PayTM Gateway के लिए सेलेक्ट कर सकते हैं?|PayTM Gateway के लिए कोई जरूरी नहीं है। PayTM Gateway नहीं रहने पर वो खुद ही दूसरे Gateway पर चला जाएगा।",
    "क्या Backup Payment दूसरे Payment Gateway के लिए सेलेक्ट कर सकते हैं?|हाँ जरूर दूसरे के लिए कर सकते हैं अगर वो Gateway नहीं मिला तो IRCTC के Gateway पर तुरंत ही चला जाएगा।",
    "SABBOLE एक्सटेंशन में IRCTC Login करने का समय क्या रहेगा?|टिकट बुकिंग से 5 मिनट के अंदर में ही Login करें। इससे पहले Login न करें।",
    "क्या IRCTC का ई-वॉलेट काम कर रहा है?|हाँ बिल्कुल कर रहा है। आप चाहे तो इसे भी उपयोग कर सकते हैं। परंतु इसमे Backup Payment काम नहीं करेगा।",
    "क्या सब Pair को एक साथ Login कर सकते हैं?|नहीं! एक साथ सब Pair Login ना करें! एक Login हो जाने के बाद ही दूसरे Pair को Login करें।",
    "कौन-कौन से Gateway पर QR Code अपने आप बड़ा हो सकता है?|IRCTC, PhonePe और PayTM के Gateway पर QR Code अपने आप बड़ा हो जाएगा, जिससे स्कैन करके पेमेंट करने में आसानी होगा।",
    "क्या Proxy IP का उपयोग कर सकते हैं?|हाँ बिल्कुल कर सकते हैं। कोई भी Proxy IP का उपयोग कर सकता है।",
    "आपको SABBOLE एक्सटेंशन कैसा लगा?|हमें जरूर बताएं।"
];
var j = 0, a = 0, isBackspacing = false, isParagraph = false;
var speedForward  = 100,  // Typing Speed
    speedWait     = 5000, // Wait between typing and backspacing
    speedBetweenLines = 1500, // Wait between first and second lines
    speedBackspace    = 50,   // Backspace Speed
    nextTyping        = 100;  // Next Line Typing
typeWriter('typewriter', textArray);
function typeWriter(id, letter){
    var output     = document.querySelector('#'+id);
    var aString    = letter[a];
    var eHeader    = output.querySelector("div");
    var eParagraph = output.querySelector("span");
    if(!isBackspacing){
        if(j < aString.length){
            if(aString.charAt(j) === "|"){
                isParagraph = true;
                eHeader.classList.remove("cursor");
                eParagraph.classList.add("cursor");
                j++;
                setTimeout(function(){
                    typeWriter(id, letter);
                }, speedBetweenLines);
            } else {
                if(!isParagraph){
                    eHeader.textContent += aString.charAt(j);
                } else {
                    eParagraph.textContent += aString.charAt(j);
                }
                j++;
                setTimeout(function(){
                    typeWriter(id, letter);
                }, speedForward);
            }
        } else if(j === aString.length){
            isBackspacing = true;
            setTimeout(function(){
                typeWriter(id, letter);
            }, speedWait);
        }
    } else {
        if(eHeader.textContent.length > 0 || eParagraph.textContent.length > 0){
            if(eParagraph.textContent.length > 0){
            eParagraph.textContent = eParagraph.textContent.substring(0, eParagraph.textContent.length - 1);
            } else if(eHeader.textContent.length > 0){
            eParagraph.classList.remove("cursor");
            eHeader.classList.add("cursor");
            eHeader.textContent = eHeader.textContent.substring(0, eHeader.textContent.length - 1);
            }
            setTimeout(function(){
                typeWriter(id, letter);
            }, speedBackspace);
        } else {
            isBackspacing = false;
            j = 0;
            isParagraph = false;
            a = (a + 1) % letter.length;
            setTimeout(function(){
                typeWriter(id, letter);
            }, nextTyping);
        }
    }
}





























// ============================================================
// EXPORT / IMPORT EXTENSION DATA
// ============================================================
function downloadExportFile(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => {URL.revokeObjectURL(url);}, 1000);
}
// ------------------------------------------------------------
// Convert ArrayBuffer -> Base64
// ------------------------------------------------------------
function arrayBufferToBase64(buffer) {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}
// ------------------------------------------------------------
// Convert Base64 -> ArrayBuffer
// ------------------------------------------------------------
function base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
}
// ------------------------------------------------------------
// Password -> AES key
// ------------------------------------------------------------
async function createEncryptionKey(password, salt) {
    const encoder = new TextEncoder();
    const passwordKey = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
    return await crypto.subtle.deriveKey({name: "PBKDF2", salt: salt, iterations: 150000, hash: "SHA-256"}, passwordKey, {name: "AES-GCM", length: 256}, false, ["encrypt", "decrypt"]);
}
// ============================================================
// EXPORT
// ============================================================
async function exportExtensionData() {
    try {
        const password = prompt("Export password enter karein:");
        // const password = 'SABBOLE';
        if (password === null) {
            return;
        }
        if (password.length < 4) {
            alert("Password minimum 4 characters ka hona chahiye.");
            exportExtensionData();
            return;
        }
        // Get ALL chrome.storage.local data
        chrome.storage.local.get(null, async (allData) => {
            if (chrome.runtime.lastError) {
                console.error("Export error:", chrome.runtime.lastError);
                alert("Data export nahi ho saka.");
                return;
            }
            try {
                const from = document.getElementById("from-station-input").value?.split(" - ")[1]?.trim() ?? "";
                const destination = document.getElementById("destination-station-input").value?.split(" - ")[1]?.trim() ?? "";
                const journey = document.getElementById("journey-date").value;
                const encoder = new TextEncoder();
                // Random salt
                const salt = crypto.getRandomValues(new Uint8Array(16));
                // Random IV
                const iv = crypto.getRandomValues(new Uint8Array(12));
                const key = await createEncryptionKey(password, salt);
                const encryptedData = await crypto.subtle.encrypt({name: "AES-GCM", iv: iv}, key, encoder.encode(JSON.stringify(allData)));
                const exportData = {sabbole_backup: true, version: 1, created_at: new Date().toISOString(), encryption: "AES-GCM", kdf: "PBKDF2-SHA256", iterations: 150000, salt: arrayBufferToBase64(salt.buffer), iv: arrayBufferToBase64(iv.buffer), data: arrayBufferToBase64(encryptedData)};
                const filename = from+"-"+destination+" "+journey+" SABBOLE "+new Date().toString().split(" ")[4]+".json";
                downloadExportFile(exportData, filename);
                alert("Data successfully exported!");
            } catch (error) {
                console.error("Encryption error:", error);
                alert("Data encrypt nahi ho saka.");
            }
        });
    } catch (error) {
        console.error("Export error:", error);
        alert("Data export karte samay error aaya.");
    }
}
// ============================================================
// IMPORT
// ============================================================
function importExtensionData() {
    const fileInput = document.getElementById("import-data-file");
    fileInput.value = "";
    fileInput.click();
}
document.getElementById("import-data-file").addEventListener("change", function () {
    const file = this.files[0];
    if (!file) {
        return;
    }
    const reader = new FileReader();
    reader.onload = async function () {
        try {
            const backup = JSON.parse(reader.result);
            // ------------------------------------------------
            // Validate backup
            // ------------------------------------------------
            if (!backup || backup.sabbole_backup !== true || backup.version !== 1 || backup.encryption !== "AES-GCM" || !backup.salt || !backup.iv || !backup.data) {
                alert("Invalid SABBOLE backup file.");
                return;
            }
            const password = prompt("Backup password enter karein:");
            // const password = 'SABBOLE';
            if (password === null || !password) {
                alert("Password required hai.");
                return;
            }
            const salt = new Uint8Array(base64ToArrayBuffer(backup.salt));
            const iv = new Uint8Array(base64ToArrayBuffer(backup.iv));
            const encryptedData = base64ToArrayBuffer(backup.data);
            const key = await createEncryptionKey(password, salt);
            let decrypted;
            try {
                decrypted = await crypto.subtle.decrypt({name: "AES-GCM", iv: iv}, key, encryptedData);
            } catch (error) {
                console.error("Decryption error:", error);
                alert("Wrong password ya backup file damaged hai.");
                return;
            }
            const decoder = new TextDecoder();
            const importedData = JSON.parse(decoder.decode(decrypted));
            if (!importedData || typeof importedData !== "object" || Array.isArray(importedData)) {
                alert("Backup data invalid hai.");
                return;
            }
            // ------------------------------------------------
            // Confirmation
            // ------------------------------------------------
            const confirmed = confirm("Import karne par existing saved data replace ho jayega.\n\n" + "Kya aap continue karna chahte hain?");
            if (!confirmed) {
                return;
            }
            // ------------------------------------------------
            // Replace current local storage
            // ------------------------------------------------
            chrome.storage.local.clear(() => {
                if (chrome.runtime.lastError) {
                    console.error("Clear error:", chrome.runtime.lastError);
                    alert("Existing data clear nahi ho saka.");
                    return;
                }
                chrome.storage.local.set(importedData, () => {
                    if (chrome.runtime.lastError) {
                        console.error("Import error:", chrome.runtime.lastError);
                        alert("Data import nahi ho saka.");
                        return;
                    }
                    // Keep finalData synchronized
                    finalData = importedData;
                    alert("Data successfully imported!");
                    window.location.reload(true);
                });
            });
        } catch (error) {
            console.error("Import error:", error);
            alert("Invalid backup file ya file read nahi ho saki.");
        }
    };
    reader.onerror = function () {
        alert("Backup file read nahi ho saki.");
    };
    reader.readAsText(file);
});
// ============================================================
// BUTTON EVENTS
// ============================================================
document.getElementById("import-data-btn").addEventListener("click", importExtensionData);




document.addEventListener("DOMContentLoaded", () => {
    const loginInput = document.getElementById("irctc-login");
    const passwordInput = document.getElementById("irctc-password");
    const dropdown = document.getElementById("irctc-id-dropdown");

    if (!loginInput || !passwordInput || !dropdown) return;

    let accounts = [];
    let isLoaded = false;
    let isLoading = false;
    let filteredAccounts = [];
    let selectedIndex = -1;

    // Load accounts from TXT file
    async function loadAccounts() {
        if (isLoaded) return accounts;
        if (isLoading) return [];

        isLoading = true;

        try {
            const response = await fetch("./irctc.txt", {
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("irctc.txt load failed");
            }

            const data = await response.text();

            accounts = data
                .split(/\r?\n/)
                .map(line => line.trim())
                .filter(line => line && line.includes(":"))
                .map(line => {
                    const index = line.indexOf(":");

                    return {
                        username: line.slice(0, index).trim(),
                        password: line.slice(index + 1).trim()
                    };
                })
                .filter(account => account.username && account.password);

            isLoaded = true;
            return accounts;

        } catch (error) {
            console.error("Account loading error:", error);
            return [];

        } finally {
            isLoading = false;
        }
    }

    // Select account
    function selectAccount(index) {
        const account = filteredAccounts[index];

        if (!account) return;

        loginInput.value = account.username;
        passwordInput.value = account.password;

        loginInput.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        passwordInput.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        loginInput.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        passwordInput.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        dropdown.classList.remove("show");
        selectedIndex = -1;
    }

    // Highlight selected item
    function updateSelection() {
        const items = dropdown.querySelectorAll(".id-item");

        items.forEach((item, index) => {
            item.classList.toggle(
                "active",
                index === selectedIndex
            );
        });

        const activeItem = items[selectedIndex];

        if (activeItem) {
            activeItem.scrollIntoView({
                block: "nearest"
            });
        }
    }

    // Create dropdown
    async function showDropdown() {
        dropdown.innerHTML = `
            <div class="id-item">Loading accounts...</div>
        `;

        dropdown.classList.add("show");

        const list = await loadAccounts();

        if (!dropdown.classList.contains("show")) return;

        dropdown.innerHTML = "";

        if (!list.length) {
            dropdown.classList.remove("show");
            return;
        }

        filterAccounts();
    }

    // Search accounts
    function filterAccounts() {
        const searchText = loginInput.value.trim().toLowerCase();

        filteredAccounts = accounts.filter(account =>
            account.username.toLowerCase().includes(searchText)
        );

        selectedIndex = -1;
        dropdown.innerHTML = "";

        if (!filteredAccounts.length) {
            // const empty = document.createElement("div");
            // empty.className = "id-item";
            // empty.textContent = "No accounts found";
            // dropdown.appendChild(empty);
            return;
        }

        filteredAccounts.forEach((account, index) => {
            const item = document.createElement("div");

            item.className = "id-item";
            item.textContent = account.username;

            item.addEventListener("mouseenter", () => {
                selectedIndex = index;
                updateSelection();
            });

            item.addEventListener("click", () => {
                selectAccount(index);
            });

            dropdown.appendChild(item);
        });
    }

    // Username click
    loginInput.addEventListener("click", async () => {
        if (dropdown.classList.contains("show")) {
            dropdown.classList.remove("show");
        } else {
            await showDropdown();
        }
    });

    // Live search while typing
    loginInput.addEventListener("input", async () => {
        if (!dropdown.classList.contains("show")) {
            await showDropdown();
        } else {
            filterAccounts();
        }
    });

    // Keyboard navigation
    loginInput.addEventListener("keydown", event => {

        if (event.key === "ArrowDown") {
            event.preventDefault();

            if (!dropdown.classList.contains("show")) {
                showDropdown();
                return;
            }

            if (filteredAccounts.length) {
                selectedIndex++;

                if (selectedIndex >= filteredAccounts.length) {
                    selectedIndex = 0;
                }

                updateSelection();
            }
        }

        else if (event.key === "ArrowUp") {
            event.preventDefault();

            if (!dropdown.classList.contains("show")) {
                showDropdown();
                return;
            }

            if (filteredAccounts.length) {
                selectedIndex--;

                if (selectedIndex < 0) {
                    selectedIndex = filteredAccounts.length - 1;
                }

                updateSelection();
            }
        }

        else if (event.key === "Enter") {
            if (
                dropdown.classList.contains("show") &&
                selectedIndex >= 0
            ) {
                event.preventDefault();
                selectAccount(selectedIndex);
            }
        }

        else if (event.key === "Escape") {
            dropdown.classList.remove("show");
            selectedIndex = -1;
        }
    });

    // Close dropdown on outside click
    document.addEventListener("click", event => {
        if (
            !loginInput.contains(event.target) &&
            !dropdown.contains(event.target)
        ) {
            dropdown.classList.remove("show");
            selectedIndex = -1;
        }
    });

});


