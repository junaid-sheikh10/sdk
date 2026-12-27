// Pretends to be a model call that takes 1 second
async function fakeCall(id: number): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return `answer ${id}`;
}

console.time('one by one');
await fakeCall(1);
await fakeCall(2);
await fakeCall(3);
console.timeEnd('one by one');

console.time('together');
await Promise.all([fakeCall(1), fakeCall(2), fakeCall(3)]);
console.timeEnd('together');