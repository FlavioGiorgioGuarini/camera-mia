// Screen deltas are right-positive and down-positive. Room + archive rotate
// clockwise from their own forward vectors. YXZ camera yaw is counterclockwise.
export function follow(dx:number,dy:number,sensitivity=1,axis:1|-1=1) {
  return {yaw:dx*.0034*sensitivity*axis,pitch:-dy*.0034*sensitivity}
}
