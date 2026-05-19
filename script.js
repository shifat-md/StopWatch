let count = 0;
let second = 0;
let minute = 0;
let myInterval = null;

document.getElementById("start").addEventListener("click", function(){
    if (myInterval === null) {
        myInterval = setInterval(counter,10);
    }
});

document.getElementById("stop").addEventListener("click", function(){
    clearInterval(myInterval);
    myInterval = null;
});

document.getElementById("reset").addEventListener("click", function () {
    clearInterval(myInterval);
    myInterval = null;

    count = 0;
    second = 0;
    minute = 0;

    document.getElementById("counter").innerHTML = "0";
    document.getElementById("second").innerHTML = "0:";
    document.getElementById("minute").innerHTML = "0:";
})

function counter(){
    count++;
    if (count===100) {
        count = 0 ;
        second++;
    }
    if (second===60) {
        second = 0;
        minute++;
    }
    document.getElementById("counter").innerHTML = count;
    document.getElementById("second").innerHTML = second + ":";
    document.getElementById("minute").innerHTML = minute + ":";
}