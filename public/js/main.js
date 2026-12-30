// Starts the app. Must load last.

function start(){
  const saved = load();
  if (saved) st = Object.assign(JSON.parse(JSON.stringify(BLANK)), saved);
  if (!Array.isArray(st.p)) st.p = [];
  if (!Array.isArray(st.x)) st.x = [];
  lpSync();
  drawCourses(); drawPicked(); drawX(); drawLP(); syncFields(); drawResults(); drawExpLog(); route(true);
}
start();
