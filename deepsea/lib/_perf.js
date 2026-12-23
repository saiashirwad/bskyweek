const t0 = Date.now();
let s = 0;
for (let i = 0; i < 5000000; i++) { s += Math.sin(i * 0.001) * 0.5; }
const t1 = Date.now();
const a = new Float32Array(3000000);
for (let i = 0; i < a.length; i++) a[i] = i * 0.5;
const t2 = Date.now();
return { sin5M: t1 - t0, fill3M: t2 - t1, s };
