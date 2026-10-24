/** Context fading must restore the actual source surface without recoloring it. */
export function rememberSourceSurface(material) {
 material.userData.car360SourceSurface={opacity:material.opacity,transparent:material.transparent,depthWrite:material.depthWrite};
 return material;
}
export function setSurfaceFaded(material,faded) {
 const source=material.userData.car360SourceSurface;
 material.transparent=faded?true:source.transparent;
 material.opacity=faded?source.opacity*.13:source.opacity;
 material.depthWrite=faded?false:source.depthWrite;
 material.needsUpdate=true;
}
