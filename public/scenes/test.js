V.scenes.test = { noHud:false, draw(ctx,u){
  ctx.fillStyle='#e9e2d0'; ctx.fillRect(0,0,V.PW,V.PH);
  const m=V.cat.move(u);
  V.cat.sit(ctx,220,560,360,{...m});
  V.cat.loaf(ctx,560,560,300,{});
  V.cat.curl(ctx,860,420,130,{eyes:true});
  V.cat.side(ctx,1160,560,360,{});
  V.cat.lie(ctx,1500,560,300,{tailDrop:1});
  V.cat.walk(ctx,1500,760,240,0.2,{});
}};
