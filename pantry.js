let pantryFX = null;
const lightModes = ["Auto", "Leve", "Média", "Alta", "Clássica"];
function changeLight() {
  opt.light = ((opt.light || 0) + 1) % lightModes.length;
  saveOpt();
  if (g?.region) {
    builtMap = null;
    if (mode === "walk") {
      walk();
      view(performance.now());
    }
  }
  tuneLight();
  settings();
  focusAt(
    controls().findIndex(
      (el) => el.getAttribute("onclick") === "changeLight()",
    ),
  );
}

function pantryLighting(T, mats, wood, edge) {
  const chapter = region().chapter - 1,
    palette = inks[chapter];
  scene.fog.color.set(palette[0]);
  scene.fog.density = halls[chapter][3] * 1.24;
  const flames = [],
    lights = [0, 1, 2, 3].map(() => new T.Vector3(0, -100, 0));
  let quality = opt.light || 2,
    previous = 0,
    slow = 0;
  const common = {
    clock: { value: 0 },
    haze: { value: scene.fog.color },
    air: { value: new T.Color(palette[1]) },
    accent: { value: new T.Color(palette[2]) },
    trim: { value: new T.Color(halls[chapter][0]) },
    metal: { value: new T.Color(halls[chapter][1]) },
    density: { value: scene.fog.density },
    flames: { value: lights },
    level: { value: quality },
  };
  const vertexShader = `
 varying vec3 world,N;varying vec2 st;
 void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  world=p.xyz; N=normalize(mat3(instanceMatrix)*normal);
  st=uv;
  #if KIND == 6
  vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  if(span.y>max(span.x,span.z))st=uv.yx;
  st.y=st.y*.32+.6*fract(sin(instanceMatrix[3].x+instanceMatrix[3].z)*39.);
  #endif
  gl_Position=projectionMatrix*viewMatrix*p;
 }`;
  // Work in linear light. Keep ink strokes dark even under bright reflections.
  const fragmentShader = `
 varying vec3 world,N; varying vec2 st;
 uniform vec3 haze,air,accent,trim,metal; uniform float density;uniform float clock,level; uniform vec3 flames[4];uniform sampler2D paint;
 float luma(vec3 c){return dot(c,vec3(.3,.55,.15));}
 void main(){
  vec3 albedo=texture2D(paint,st).rgb;
  vec3 eye=cameraPosition-world;
  float dist=length(eye);vec3 V=normalize(eye);
  vec3 L=eye+vec3(-viewMatrix[0][0]*.7,-.37,-viewMatrix[2][0]*.7);
  float phase=sin(clock*5.5)+.3*sin(clock*16.);
  float lampPower=(4.6+.24*phase)/(1.+dot(L,L)*.27);
  vec3 n=N;
  float ink=luma(albedo);
  #if KIND < 6
  if(level>1.5){
    vec2 slope=vec2(dFdx(ink),dFdy(ink));
    vec3 tangent=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
    vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
    n=normalize(n-.68*(slope.x*tangent+slope.y*up));
  }
  #endif
  vec3 light=air+vec3(1.,.61,.215)*lampPower*(.24+.76*max(dot(n,normalize(L)),0.));
  float gloss=.0;
  for(int i=0;i<4;i++){
   if(float(i)>=level+1.)break;
   vec3 delta=flames[i]-world;
   float power=max(0.,1.-dot(delta,delta)/26.);
   light+=accent*power*power*(2.2+.19*phase)*(.47+.53*max(0.,dot(n,normalize(delta))));
   gloss+=power*pow(max(0.,dot(n,normalize(normalize(delta)+V))),19.);
  }
  vec2 edgeDist=abs(mod(world.xz,4.)-2.);
  float contact=smoothstep(0.,.38,length(edgeDist));
  float ao=.42+.58*contact;
  #if KIND < 4
   ao*=.42+.58*smoothstep(.02,.62,min(world.y,3.8-world.y));
   ao*=.55+.45*smoothstep(.025,.12,min(st.x,1.-st.x));
  #elif KIND == 6
   albedo=trim*(.51+2.85*sqrt(ink));
   ao*=.54+.46*smoothstep(0.,.055,min(st.x,1.-st.x));
  #elif KIND == 7
   albedo=metal*(.42+.58*smoothstep(.0,.13,min(st.y,1.-st.y)));
  #endif
  vec3 c=albedo*light*ao;
  #if KIND == 1 || KIND == 2 || KIND == 4 || KIND == 7 || KIND == 0
   float glint=pow(max(dot(n,normalize(V+normalize(L))),0.),12.)*lampPower;
   float mask=smoothstep(.025,.24,ink);
   #if KIND == 7
   mask=.85;
   #elif KIND == 4
   mask*=.23;
   #endif
   c+=vec3(1.,.72,.35)*mask*(.48*gloss+.37*glint);
  #endif
  #if KIND == 2 && CHAPTER == 0
  float fire=length((st-vec2(.5,.73))*vec2(1.,.84));
  c+=vec3(1.,.45,.055)*(.95+.1*phase)*exp(-fire*10.)*(.26+albedo.r*2.);
  #endif
  c=mix(c,haze,1.-exp(-density*density*dist*dist));
  c*=1.-.44*smoothstep(.29,.78,length((gl_FragCoord.xy/viewportSize)-.5));
  c=c*(1.+.29*c)/(1.+.81*c);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`;
  let woodReplacement, edgeReplacement;
  const size = new T.Vector2();
  [...mats, wood, edge].forEach((m, i) => {
    const paint = m.map || mats[5].map;
    const shader = new T.ShaderMaterial({
      defines: { KIND: i, CHAPTER: chapter },
      uniforms: {
        ...common,
        paint: { value: paint },
        viewportSize: { value: size },
      },
      vertexShader,
      fragmentShader: "uniform vec2 viewportSize;\n" + fragmentShader,
    });
    shader.map = paint;
    if (i < 6) mats[i] = shader;
    else if (i === 6) woodReplacement = shader;
    else edgeReplacement = shader;
  });

  const group = new T.Group();
  scene.add(group);
  const shadows = [];
  const oval = new T.PlaneGeometry(2.15, 1.16);
  const shade = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec2 v;void main(){gl_FragColor=vec4(.055,.015,.074,.68*(1.-smoothstep(.0,.50,length(v-.5))));}",
  });

  const halos = [];
  const halo = new T.PlaneGeometry(2.55, 2.55);
  const glow = new T.ShaderMaterial({
    uniforms: common,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform vec3 accent;uniform float clock;void main(){float r=length(v-.5);gl_FragColor=vec4(accent,pow(max(0.,1.-2.*r),3.)*(.59+.06*sin(7.*clock)));}`,
  });
  const rand = rng(312),
    geo = new T.BufferGeometry();
  geo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 1800 }, () => rand()),
      3,
    ),
  );
  const dust = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: common,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float clock;varying float power;
 void main(){
 vec3 d=position*vec3(16.,4.,16.)+vec3(.2*sin(clock+position.z*30.),clock*.083,.11*clock);
 vec3 span=vec3(16.,4.,16.);
 d=mod(d-cameraPosition+span*.5,span)-span*.5;
 power=(.44+.33*sin(41.*position.x+clock*2.))*(1.-smoothstep(3.,7.9,length(d)))*smoothstep(.4,1.4,length(d))*(1.-smoothstep(1.45,2.,abs(d.y)));
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+d,1.);
 gl_PointSize=clamp(12./max(.1,gl_Position.w),1.,5.);
 }`,
      fragmentShader: `uniform vec3 accent;varying float power;void main(){gl_FragColor=vec4(mix(accent,vec3(1.),.3),power*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`,
    }),
  );
  dust.frustumCulled = false;
  group.add(dust);
  return {
    wood: woodReplacement,
    edge: edgeReplacement,
    shadow(sprite) {
      const mesh = new T.Mesh(oval, shade);
      mesh.rotation.x = -Math.PI / 2;
      mesh.renderOrder = -1;
      group.add(mesh);
      shadows.push({ sprite, mesh });
    },
    torch(x, z, dx, dz) {
      // Wall texture UV to room coordinates for lamps, furnace vents and sconces.
      for (const [u, v] of palette[3]) {
        const across = (u - 0.5) * 4;
        const X = x - dz * across,
          Z = z + dx * across;
        const fire = new T.Mesh(halo, glow);
        fire.position.set(X - 0.09 * dx, 3.8 * v, Z - 0.09 * dz);
        fire.rotation.y = Math.atan2(-dx, -dz);
        group.add(fire);
        halos.push(fire);
        flames.push(new T.Vector3(X - 0.52 * dx, 3.8 * v, Z - 0.52 * dz));
      }
    },
    tick(t) {
      for (const { sprite, mesh } of shadows) {
        mesh.visible =
          sprite.visible &&
          sprite.position.distanceToSquared(cam.position) < 196;
        if (mesh.visible)
          mesh.position.set(sprite.position.x, 0.017, sprite.position.z);
      }
      if (!opt.light && moving && previous && t > previous) {
        slow = Math.max(0, slow + (t - previous > 25 ? 1 : -1));
        if (slow > 9) quality = 1;
      }
      previous = moving ? t : 0;
      for (const fire of halos)
        fire.visible =
          fire.position.distanceToSquared(cam.position) <
          (quality === 1 ? 64 : 400);
      if (
        quality === 1 &&
        size.x !== 768 &&
        renderer.getPixelRatio() > 768 / stage.clientWidth
      ) {
        renderer.setPixelRatio(768 / stage.clientWidth);
      }
      renderer.getDrawingBufferSize(size);
      common.level.value = quality;
      common.clock.value = quiet.matches ? 0 : t / 1000;
      dust.visible = quality > 1 && !quiet.matches;
      geo.setDrawRange(0, quality === 3 ? 600 : 315);
      flames.sort(
        (a, b) =>
          a.distanceToSquared(cam.position) - b.distanceToSquared(cam.position),
      );
      for (let i = 0; i < Math.min(flames.length, 4); i++)
        lights[i].copy(flames[i]);
    },
  };
}
