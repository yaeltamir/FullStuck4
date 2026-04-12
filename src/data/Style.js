export default function Style(fontFamily, fontSize, color, fontWeight, fontStyle) {
  this.fontFamily = fontFamily !== undefined ? fontFamily : 'inherit';
  this.fontSize   = fontSize   !== undefined ? fontSize   : 16;
  this.color      = color      !== undefined ? color      : '#000000';
  this.fontWeight = fontWeight !== undefined ? fontWeight : 'normal';
  this.fontStyle  = fontStyle  !== undefined ? fontStyle  : 'normal';
}
