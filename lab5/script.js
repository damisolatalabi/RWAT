function getNewPromise(value, delay) {
   return new Promise((resolve, reject) => {
      setTimeout(() => { 
         resolve(value);
      }, delay);
   });
} //reates a promise that resolves with value after delay milliseconds. Until the timer fires, the promise is pending. Once resolve(value) runs, it becomes fulfilled

getNewPromise("Hello from the promise!", 1000)
  .then(value => {
    document.querySelector("#p1").textContent = value;
  });

getNewPromise("functional programming", 800)
  .then(s => s.toUpperCase())          // "FUNCTIONAL PROGRAMMING"
  .then(s => s.split("").reverse().join(""))  // "GNIMMARGORP LANOITCNUF"
  .then(s => {
    document.querySelector("#p2").textContent = s;
  });// demonstrates chaining of promises. Each then() returns a new promise that resolves with the return value of the callback function. The next then() in the chain receives that value as its input.

getNewPromise(42, 3000)
    .then(result => result * 2)
    .then(result => {
        getNewPromise(result + 16, 1000)
            .then(result => console.log("Nested result: ", result))
            .catch((e) => { })
        return result;
    })
    .then(result => console.log("Final result: ", result * -1))
    .catch((e) => console.error("Failed: ", e.message));

getNewPromise(42, 3000)
    .then(result => result * 2)
    .then(result => {
        getNewPromise(result + 16, 1000)
            .then(result => console.log("Nested result: ", result))
            .catch((e) => { })
        return result;
    })
    .then(result => console.log("Final result: ", result * -1))
    .catch((e) => console.error("Failed: ", e.message));