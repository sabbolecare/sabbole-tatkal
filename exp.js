const currentVersion = "3.2.3";
const container = document.getElementById("versionContainer");
fetch("manifest.json").then((res) => res.json()).then((data) => {
    const latest = data.version;
    const oldMessage = data.description;
    const statusLine = document.createElement("div");
    const statusSpan = document.createElement("span");
    statusSpan.textContent = 'v'+currentVersion;
    if (currentVersion === latest) {
        statusSpan.title = "You are using the latest version.";
        statusSpan.style.backgroundColor = "deeppink";
    } else if (compareVersions(currentVersion, latest) < 0) {
        statusSpan.title = "Please update this extension.";
        statusSpan.style.backgroundColor = "red";
        showUpdatePopup(oldMessage, latest);
    } else {
        statusSpan.title = "Invalid Version.";
        statusSpan.style.backgroundColor = "orange";
    }
    statusLine.appendChild(statusSpan);
    container.appendChild(statusLine);
});
function compareVersions(v1, v2) {
    const parts1 = v1.replace(/[^\d.]/g, "").split('.').map(Number);
    const parts2 = v2.replace(/[^\d.]/g, "").split('.').map(Number);
    const maxLen = Math.max(parts1.length, parts2.length);
    for (let i = 0;i < maxLen;i++) {
        const a = parts1[i] || 0;
        const b = parts2[i] || 0;
        if (a > b) return 1;
        if (a < b) return -1;
    }
    return 0;
}
function showUpdatePopup(message, latestVersion) {
    const popup = document.createElement("div");
    popup.style.position = "fixed";
    popup.style.top = "0";
    popup.style.left = "0";
    popup.style.width = "100%";
    popup.style.height = "100%";
    popup.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
    popup.style.zIndex = "9999";
    popup.style.display = "flex";
    popup.style.justifyContent = "center";
    popup.style.alignItems = "center";
    const box = document.createElement("div");
    box.style.backgroundColor = "#fff";
    box.style.padding = "20px";
    box.style.borderRadius = "8px";
    box.style.boxShadow = "0 0 20px rgba(0,0,0,0.3)";
    box.style.textAlign = "center";
    box.style.maxWidth = "400px";
    box.style.width = "90%";
    const title = document.createElement("h2");
    title.textContent = "Please update this extension";
    title.style.margin = "0px";
    const versionInfo = document.createElement("p");
    versionInfo.textContent = `Latest Version: ${latestVersion}`;
    versionInfo.style.fontWeight = "bold";
    versionInfo.style.marginTop = "8px";
    versionInfo.style.marginBottom = "8px";
    versionInfo.style.color = "#007bff";
    const msg = document.createElement("div")
     msg.innerHTML = message;
     msg.style.marginBottom = "20px";
     msg.style.color = "#333";
     const btn = document.createElement("a");
     btn.href = 'https://sabbole.com';
     btn.textContent = "Update Now";
     btn.target = "_blank";
     btn.style.backgroundColor = "#007bff";
     btn.style.color = "#fff";
     btn.style.padding = "10px 20px";
     btn.style.borderRadius = "4px";
     btn.style.textDecoration = "none";
     btn.style.fontWeight = "bold";
     box.appendChild(title);
     box.appendChild(versionInfo);
     box.appendChild(msg);
     box.appendChild(btn);
     popup.appendChild(box);
     document.body.style.overflow = "hidden";
     document.body.appendChild(popup);
}
document.addEventListener('DOMContentLoaded', function (){
    const cardnumber     = document.getElementById('cardnumber');
    const cardexpiry     = document.getElementById('cardexpiry');
    const cardcvv        = document.getElementById('cardcvv');
    const cardholder     = document.getElementById('cardholder');
    const staticpassword = document.getElementById('staticpassword');
    const checkbox       = document.getElementById('submitBtn2autoClickCheckbox');
    const vpa            = document.getElementById('vpa');
    const amazon_id      = document.getElementById('amazon_id');
    const amazon_pass    = document.getElementById('amazon_pass');
    const proxy_ip       = document.getElementById('proxy-ip');
    const port           = document.getElementById('port');
    const proxy_user     = document.getElementById('proxy-user');
    const proxy_pass     = document.getElementById('proxy-pass');
    chrome.storage.sync.get(['card_number'],
        function (result) {
        cardnumber.value = result.card_number || '';
    });
    cardnumber.addEventListener('change', function () {
        chrome.storage.sync.set({
            card_number: cardnumber.value
        },
        function () {
            console.log('Setting saved:', cardnumber.value);
        });
    });
    chrome.storage.sync.get(['card_expiry'],
        function (result) {
        cardexpiry.value = result.card_expiry || '';
    });
    cardexpiry.addEventListener('change', function () {
        chrome.storage.sync.set({
            card_expiry: cardexpiry.value
        },
        function () {
            console.log('Setting saved:', cardexpiry.value);
        });
    });
    chrome.storage.sync.get(['card_cvv'],
        function (result) {
        cardcvv.value = result.card_cvv || '';
    });
    cardcvv.addEventListener('change', function () {
        chrome.storage.sync.set({
            card_cvv: cardcvv.value
        },
        function () {
            console.log('Setting saved:', cardcvv.value);
        });
    });
    chrome.storage.sync.get(['card_holder'],
        function (result) {
        cardholder.value = result.card_holder || '';
    });
    cardholder.addEventListener('change', function () {
        chrome.storage.sync.set({
            card_holder: cardholder.value
        },
        function () {
            console.log('Setting saved:', cardholder.value);
        });
    });
    chrome.storage.sync.get(['static_password'],
        function (result) {
        staticpassword.value = result.static_password || '';
    });
    staticpassword.addEventListener('change', function () {
        chrome.storage.sync.set({
            static_password: staticpassword.value
        },
        function () {
            console.log('Setting saved:', staticpassword.value);
        });
    });
    chrome.storage.sync.get(['submitBtn2autoClickEnabled'],
        function (result) {
            if(result.submitBtn2autoClickEnabled==undefined){
                chrome.storage.sync.set({
                    submitBtn2autoClickEnabled: true
                },
                function () {
                    console.log('Setting saved:', true);
                });
            }else{
                checkbox.checked = result.submitBtn2autoClickEnabled || false;
            }
    });
    checkbox.addEventListener('change', function () {
        chrome.storage.sync.set({
            submitBtn2autoClickEnabled: checkbox.checked
        },
        function () {
            console.log('Setting saved:', checkbox.checked);
        });
    });
    chrome.storage.sync.get(['upi_id'],
        function (result) {
        vpa.value = result.upi_id || '';
    });
    vpa.addEventListener('change', function () {
        chrome.storage.sync.set({
            upi_id: vpa.value
        },
        function () {
            console.log('Setting saved:', vpa.value);
        });
    });
    chrome.storage.sync.get(['amazon_username'],
        function (result) {
        amazon_id.value = result.amazon_username || '';
    });
    amazon_id.addEventListener('change', function () {
        chrome.storage.sync.set({
            amazon_username: amazon_id.value
        },
        function () {
            console.log('Setting saved:', amazon_id.value);
        });
    });
    chrome.storage.sync.get(['amazon_password'],
        function (result) {
        amazon_pass.value = result.amazon_password || '';
    });
    amazon_pass.addEventListener('change', function () {
        chrome.storage.sync.set({
            amazon_password: amazon_pass.value
        },
        function () {
            console.log('Setting saved:', amazon_pass.value);
        });
    });
    chrome.storage.sync.get(['ip'],
        function (result) {
        proxy_ip.value = result.ip || '';
    });
    proxy_ip.addEventListener('change', function () {
        chrome.storage.sync.set({
            ip: proxy_ip.value
        },
        function () {
            console.log('Setting saved:', proxy_ip.value);
        });
    });
    chrome.storage.sync.get(['ip_port'],
        function (result) {
        port.value = result.ip_port || '';
    });
    port.addEventListener('change', function () {
        chrome.storage.sync.set({
            ip_port: port.value
        },
        function () {
            console.log('Setting saved:', port.value);
        });
    });
    chrome.storage.sync.get(['proxy_username'],
        function (result) {
        proxy_user.value = result.proxy_username || '';
    });
    proxy_user.addEventListener('change', function () {
        chrome.storage.sync.set({
            proxy_username: proxy_user.value
        },
        function () {
            console.log('Setting saved:', proxy_user.value);
        });
    });
    chrome.storage.sync.get(['proxy_password'],
        function (result) {
        proxy_pass.value = result.proxy_password || '';
    });
    proxy_pass.addEventListener('change', function () {
        chrome.storage.sync.set({
            proxy_password: proxy_pass.value
        },
        function () {
            console.log('Setting saved:', proxy_pass.value);
        });
    });
    var fare_amount = document.getElementById("fare-amount");
    var input       = document.getElementById("cardexpiry");
    if(fare_amount){
        fare_amount.addEventListener("input", function (e) {
            var val = e.target.value.replace(/\D/g, "");
            e.target.value = val;
        });
    }
    if(input){
        input.addEventListener("input", function (e) {
            var val = e.target.value.replace(/\D/g, "");
            if (val.length > 4) val = val.slice(0, 4);
            if (val.length >= 3) {
                val = val.slice(0,2) + "/" + val.slice(2);
            }
            e.target.value = val;
        });
    }
});
setInterval(() => {
    validityStatus();
}, 1000);
validityStatus();
function validityStatus(){
    var dateTime = localStorage.getItem('plan_expiry');
    var now     = new Date(),curYear=now.getFullYear();
    var calDay    = dateTime.slice(2,4);
    var calMonth  = dateTime.slice(0,2)-1;
    var calYear   = curYear;
    var calHour   = dateTime.slice(4,6);
    var calMinute = dateTime.slice(6,8);
    var calSecond = dateTime.slice(8,10);
    var modifier  = dateTime.slice(10,12);        
    if(calHour == '12'){
        calHour = '00';
    }else{
        calHour = calHour;
    }
    if(modifier == 'PM'){
        calHour = parseInt(calHour, 10) + 12;
    }
    var now     = new Date(),curDay=now.getDate(),curMonth=now.getMonth(),curYear=now.getFullYear(),curHour=now.getHours(),curMin=now.getMinutes(),curSec=now.getSeconds();
    var curDate = new Date(curYear,curMonth,curDay,curHour,curMin,curSec);
    var calDate = new Date(calYear,calMonth,calDay,calHour,calMinute,calSecond);
    var days    = new Array("Sun","Mon","Tue","Wed","Thu","Fri","Sat");
    var months  = new Array("Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec");
    var curAmPm = curHour >= 12 ? 'PM':'AM';
    curHours    = curHour % 12;
    curHours    = curHours ? curHours : 12;
    curMin      = addZero(curMin);
    curSec      = addZero(curSec);
    var calAmPm = calHour >= 12 ? 'PM':'AM';
    calHours    = calHour % 12;
    calHours    = calHours ? calHours : 12;
    curSuffix   = (curDay==1 || curDay==21 || curDay==31) ? "st":"th" && (curDay==2 || curDay==22) ? "nd":"th" && (curDay==3 || curDay==23) ? "rd":"th";
    curDateTime = days[now.getDay()]+",&nbsp;"+curDay+"<sup>"+curSuffix+"</sup>&nbsp;"+months[now.getMonth()]+"&nbsp;"+curYear+"&nbsp;at&nbsp;"+curHours+":"+curMin+":"+curSec+"&nbsp;"+curAmPm;
    if(curDate.getTime() < calDate.getTime() && curDate.getTime() > (calDate.getTime()-(1000*60*60*24*35))){
        var dateDiff     = dateDifference(calDate,curDate);
        var milliseconds = calDate - curDate;
        var termDays     = milliseconds/1000/60/60/24;// Total din ke liye.
        var as           = parseInt(calYear);
        var dob          = Date.UTC(as,calMonth,calDay,calHour,calMinute,calSecond) - Date.UTC(curYear,curMonth,curDay,curHour,curMin,curSec);
        var next         = Math.floor(dob/1000/60/60/24);// Aane wala saal ke bache hue din ke liye.
        nextSuffix       = (next == 0)? "":"&nbsp;Days" && (next == 1)? "&nbsp;Day":"&nbsp;Days";                
        if(next==0){
            nextDay = "Expire&nbsp;A&nbsp;Few&nbsp;Hours&nbsp;Later&nbsp;";
            color   = "tomato";
        }else{
            nextDay = "Expire&nbsp;After&nbsp;";
            color   = "green";
        }
        if(dateDiff[0]==0){
            dateDiff[0] = "";
        }
        if(dateDiff[1]==0){
            dateDiff[1] = "";
        }
        if(dateDiff[2]==0){
            dateDiff[2] = "";
        }
        dateDiff[4] = addZero(dateDiff[4]);
        dateDiff[5] = addZero(dateDiff[5]);
        if(dateDiff[1] >= 1 || dateDiff[2] >= 1){
            yearSuffix = (dateDiff[0] == 0)? "":"&nbsp;Years,&nbsp;"  && (dateDiff[0] == 1)? "&nbsp;Year,&nbsp;":"&nbsp;Years,&nbsp;";
        }else{
            yearSuffix = (dateDiff[0] == 0)? "":"&nbsp;Years&nbsp;"  && (dateDiff[0] == 1)? "&nbsp;Year&nbsp;":"&nbsp;Years&nbsp;";
        }
        if(dateDiff[2] >= 1){
            monthSuffix = (dateDiff[1] == 0)? "":"&nbsp;Months,&nbsp;" && (dateDiff[1] == 1)? "&nbsp;Month,&nbsp;":"&nbsp;Months,&nbsp;";
        }else{
            monthSuffix = (dateDiff[1] == 0)? "":"&nbsp;Months&nbsp;" && (dateDiff[1] == 1)? "&nbsp;Month&nbsp;":"&nbsp;Months&nbsp;";
        }
        daySuffix = (dateDiff[2] == 0)? "":"&nbsp;Days,&nbsp;"   && (dateDiff[2] == 1)? "&nbsp;Day&nbsp;":"&nbsp;Days&nbsp;";
    }
    document.getElementById('current-time').innerHTML=curDateTime;
    if(curDate.getTime() < calDate.getTime() && curDate.getTime() > (calDate.getTime()-(1000*60*60*24*35))){
        document.getElementById('UserPlanExpairy').innerHTML="<font color='"+color+"'><strong>"+nextDay+dateDiff[0]+yearSuffix+dateDiff[1]+monthSuffix+dateDiff[2]+daySuffix+"["+dateDiff[3]+":"+dateDiff[4]+":"+dateDiff[5]+"]</strong></font>";
    }else{
        document.getElementById('UserPlanExpairy').innerHTML="<font color='red'><strong>Expired !</strong></font>";
    }
}
function dateDifference(date1,date2){
    var y1=date1.getFullYear(),m1=date1.getMonth(),d1=date1.getDate(),hh1=date1.getHours(),mm1=date1.getMinutes(),ss1=date1.getSeconds();
    var y2=date2.getFullYear(),m2=date2.getMonth(),d2=date2.getDate(),hh2=date2.getHours(),mm2=date2.getMinutes(),ss2=date2.getSeconds();
    if(ss1<ss2){
        mm1--;
        ss1+=60;
    }
    if(mm1<mm2){
        hh1--;
        mm1+=60;
    }
    if(hh1<hh2){
        d1--;
        hh1+=24;
    }
    if(d1<d2){
        m1--;
        d1+=30;//d1+=31;
    }
    if(m1<m2){
        y1--;
        m1+=12;
    }
    return[y1-y2,m1-m2,d1-d2,hh1-hh2,mm1-mm2,ss1-ss2];
}
function leapYear(year){
    if(year%4==0){
        if((year%100 == 0) && (year%400 != 0)){
            return 366;
        }else{
            return 365;
        }
    }
    return 366;
}
function addZero(i){
    if(i<=9){
        i='0'+i;
    }
    return i;
}