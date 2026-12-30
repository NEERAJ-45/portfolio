export function wirePoints(index:number, mobile:boolean, card:{left:number;right:number;y:number}, x:number, y:number) {
  const row = Math.floor(index/2);
  const direction = (index%2 ? -1 : 1) * (mobile ? -1 : 1);
  const edge = direction === 1 ? card.right : card.left;
  const lane = edge + direction * (mobile ? 10+row*9 : [24,10,17][row]);
  const bend = Math.min(6, Math.abs(y-card.y)/2);
  const dy = Math.sign(y-card.y)*bend;
  return [[edge,card.y], [lane-direction*bend,card.y], [lane,card.y+dy],
    [lane,y-dy], [lane+Math.sign(x-lane)*bend,y], [x,y]];
}
