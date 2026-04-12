export default function Language(name, rows, dir) {
  this.name = name;
  this.rows = rows;
  this.dir  = dir !== undefined ? dir : 'ltr';
}
