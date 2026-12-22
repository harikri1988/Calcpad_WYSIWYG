import{$ as e,B as t,C as n,D as r,E as i,F as a,G as o,O as s,P as c,R as l,S as u,T as d,_ as f,at as p,d as m,et as ee,f as te,g as h,h as g,i as _,it as v,k as y,m as b,n as ne,nt as x,q as S,rt as re,t as ie,tt as ae,u as C,v as w,y as oe}from"./editor-handoff-Bl9pJwcR.js";
/*! @license DOMPurify 3.5.1 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.1/LICENSE */
function se(e,t){this.v=e,this.k=t}function T(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function ce(e,t){var n=e==null?null:typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(Array.isArray(e)&&(n==null||n===(typeof Symbol<`u`&&[][Symbol.iterator])||n===[][`@@iterator`]))return e;if(n!=null){var r,i,a,o,s=[],c=!0,l=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;c=!1}else for(;!(c=(r=a.call(n)).done)&&(s.push(r.value),s.length!==t);c=!0);}catch(e){l=!0,i=e}finally{try{if(!c&&n.return!=null&&(o=n.return(),Object(o)!==o))return}finally{if(l)throw i}}return s}}function le(){throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}
/*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */
function ue(e,t){return ce(e,t)||de(e,t)||le()}function de(e,t){if(e){if(typeof e==`string`)return T(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?T(e,t):void 0}}function fe(e){var t,n;function r(t,n){try{var a=e[t](n),o=a.value,s=o instanceof se;Promise.resolve(s?o.v:o).then(function(n){if(s){var c=t===`return`&&o.k?t:`next`;if(!o.k||n.done)return r(c,n);n=e[c](n).value}i(!!a.done,n)},function(e){r(`throw`,e)})}catch(e){i(2,e)}}function i(e,i){e===2?t.reject(i):t.resolve({value:i,done:e}),(t=t.next)?r(t.key,t.arg):n=null}this._invoke=function(e,i){return new Promise(function(a,o){var s={key:e,arg:i,resolve:a,reject:o,next:null};n?n=n.next=s:(t=n=s,r(e,i))})},typeof e.return!=`function`&&(this.return=void 0)}fe.prototype[typeof Symbol==`function`&&Symbol.asyncIterator||`@@asyncIterator`]=function(){return this},fe.prototype.next=function(e){return this._invoke(`next`,e)},fe.prototype.throw=function(e){return this._invoke(`throw`,e)},fe.prototype.return=function(e){return this._invoke(`return`,e)};var E=Object.entries,pe=Object.keys,me=Object.setPrototypeOf,D=Object.isFrozen,O=Object.getPrototypeOf,k=Object.getOwnPropertyDescriptor,A=Object.freeze,j=Object.seal,M=Object.create,N=typeof Reflect<`u`&&Reflect,P=N.apply,he=N.construct;A||=function(e){return e},j||=function(e){return e},P||=function(e,t){var n=[...arguments].slice(2);return e.apply(t,n)},he||=function(e){return new e(...[...arguments].slice(1))};var F=G(Array.prototype.forEach),ge=G(Array.prototype.lastIndexOf),_e=G(Array.prototype.pop),ve=G(Array.prototype.push),I=G(Array.prototype.slice),ye=G(Array.prototype.splice),be=Array.isArray,xe=Fe(Set),Se=G(Set.prototype.add),Ce=G(Set.prototype.has),we=G(Set.prototype.delete),L=Fe(Map),Te=G(Map.prototype.get),Ee=G(Map.prototype.set),R=G(String.prototype.toLowerCase),De=G(String.prototype.toString),Oe=G(String.prototype.match),z=G(String.prototype.replace),ke=G(String.prototype.indexOf),Ae=G(String.prototype.trim),je=G(Number.prototype.toString),Me=G(Boolean.prototype.toString),B=typeof BigInt>`u`?null:G(BigInt.prototype.toString),Ne=typeof Symbol>`u`?null:G(Symbol.prototype.toString),V=G(Object.prototype.hasOwnProperty),Pe=G(Object.prototype.toString),H=RegExp.prototype.test,U=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),P(H,e,[t])},W=Fe(TypeError);function G(e){return function(t){var n=[...arguments].slice(1);return P(e,t,n)}}function Fe(e){return function(){return he(e,[...arguments])}}function K(e,t){let n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:R;if(me&&me(e,null),!be(t))return e;let r=t.length;for(;r--;){let i=t[r];if(typeof i==`string`){let e=n(i);e!==i&&(D(t)||(t[r]=e),i=e)}e[i]=!0}return e}function q(e){for(let t=0;t<e.length;t++)V(e,t)||(e[t]=null);return e}function Ie(e){let t=M(null);for(let r of E(e)){var n=ue(r,2);let i=n[0],a=n[1];V(e,i)&&(be(a)?t[i]=q(a):a&&typeof a==`object`&&a.constructor===Object?t[i]=Ie(a):t[i]=a)}return t}function Le(e){let t=M(null),n=pe(e),r=n.length;for(;r--;)t[n[r]]=e[n[r]];return t}function Re(e){switch(typeof e){case`string`:return e;case`number`:return je(e);case`boolean`:return Me(e);case`bigint`:return B?B(e):`0`;case`symbol`:return Ne?Ne(e):`Symbol()`;case`undefined`:return Pe(e);case`function`:case`object`:{if(e===null)return Pe(e);let t=e,n=J(t,`toString`);if(typeof n==`function`){let e=n(t);return typeof e==`string`?e:Pe(e)}return Pe(e)}default:return Pe(e)}}function J(e,t){for(;e!==null;){let n=k(e,t);if(n){if(n.get)return G(n.get);if(typeof n.value==`function`)return G(n.value)}e=O(e)}function n(){return null}return n}function ze(e,t){for(;e!==null;){let n=k(e,t);if(n)return n.get?G(n.get):null;e=O(e)}return null}function Be(e){if(!e)return!1;try{return U(e,``),!0}catch{return!1}}var Ve=A(`a.abbr.acronym.address.area.article.aside.audio.b.bdi.bdo.big.blink.blockquote.body.br.button.canvas.caption.center.cite.code.col.colgroup.content.data.datalist.dd.decorator.del.details.dfn.dialog.dir.div.dl.dt.element.em.fieldset.figcaption.figure.font.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.i.img.input.ins.kbd.label.legend.li.main.map.mark.marquee.menu.menuitem.meter.nav.nobr.ol.optgroup.option.output.p.picture.pre.progress.q.rp.rt.ruby.s.samp.search.section.select.shadow.slot.small.source.spacer.span.strike.strong.style.sub.summary.sup.table.tbody.td.template.textarea.tfoot.th.thead.time.tr.track.tt.u.ul.var.video.wbr`.split(`.`)),He=A(`svg.a.altglyph.altglyphdef.altglyphitem.animatecolor.animatemotion.animatetransform.circle.clippath.defs.desc.ellipse.filter.font.g.glyph.glyphref.hkern.image.line.lineargradient.marker.mask.metadata.mpath.path.pattern.polygon.polyline.radialgradient.rect.stop.style.switch.symbol.text.textpath.title.tref.tspan.view.vkern`.split(`.`)),Ue=A([`feBlend`,`feColorMatrix`,`feComponentTransfer`,`feComposite`,`feConvolveMatrix`,`feDiffuseLighting`,`feDisplacementMap`,`feDistantLight`,`feDropShadow`,`feFlood`,`feFuncA`,`feFuncB`,`feFuncG`,`feFuncR`,`feGaussianBlur`,`feImage`,`feMerge`,`feMergeNode`,`feMorphology`,`feOffset`,`fePointLight`,`feSpecularLighting`,`feSpotLight`,`feTile`,`feTurbulence`]),We=A([`animate`,`color-profile`,`cursor`,`discard`,`font-face`,`font-face-format`,`font-face-name`,`font-face-src`,`font-face-uri`,`foreignobject`,`hatch`,`hatchpath`,`mesh`,`meshgradient`,`meshpatch`,`meshrow`,`missing-glyph`,`script`,`set`,`solidcolor`,`unknown`,`use`]),Ge=A(`math.menclose.merror.mfenced.mfrac.mglyph.mi.mlabeledtr.mmultiscripts.mn.mo.mover.mpadded.mphantom.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msup.msubsup.mtable.mtd.mtext.mtr.munder.munderover.mprescripts`.split(`.`)),Ke=A([`maction`,`maligngroup`,`malignmark`,`mlongdiv`,`mscarries`,`mscarry`,`msgroup`,`mstack`,`msline`,`msrow`,`semantics`,`annotation`,`annotation-xml`,`mprescripts`,`none`]),qe=A([`#text`]),Je=A(`accept.action.align.alt.autocapitalize.autocomplete.autopictureinpicture.autoplay.background.bgcolor.border.capture.cellpadding.cellspacing.checked.cite.class.clear.color.cols.colspan.command.commandfor.controls.controlslist.coords.crossorigin.datetime.decoding.default.dir.disabled.disablepictureinpicture.disableremoteplayback.download.draggable.enctype.enterkeyhint.exportparts.face.for.headers.height.hidden.high.href.hreflang.id.inert.inputmode.integrity.ismap.kind.label.lang.list.loading.loop.low.max.maxlength.media.method.min.minlength.multiple.muted.name.nonce.noshade.novalidate.nowrap.open.optimum.part.pattern.placeholder.playsinline.popover.popovertarget.popovertargetaction.poster.preload.pubdate.radiogroup.readonly.rel.required.rev.reversed.role.rows.rowspan.spellcheck.scope.selected.shape.size.sizes.slot.span.srclang.start.src.srcset.step.style.summary.tabindex.title.translate.type.usemap.valign.value.width.wrap.xmlns`.split(`.`)),Ye=A(`accent-height.accumulate.additive.alignment-baseline.amplitude.ascent.attributename.attributetype.azimuth.basefrequency.baseline-shift.begin.bias.by.class.clip.clippathunits.clip-path.clip-rule.color.color-interpolation.color-interpolation-filters.color-profile.color-rendering.cx.cy.d.dx.dy.diffuseconstant.direction.display.divisor.dominant-baseline.dur.edgemode.elevation.end.exponent.fill.fill-opacity.fill-rule.filter.filterunits.flood-color.flood-opacity.font-family.font-size.font-size-adjust.font-stretch.font-style.font-variant.font-weight.fx.fy.g1.g2.glyph-name.glyphref.gradientunits.gradienttransform.height.href.id.image-rendering.in.in2.intercept.k.k1.k2.k3.k4.kerning.keypoints.keysplines.keytimes.lang.lengthadjust.letter-spacing.kernelmatrix.kernelunitlength.lighting-color.local.marker-end.marker-mid.marker-start.markerheight.markerunits.markerwidth.maskcontentunits.maskunits.max.mask.mask-type.media.method.mode.min.name.numoctaves.offset.operator.opacity.order.orient.orientation.origin.overflow.paint-order.path.pathlength.patterncontentunits.patterntransform.patternunits.pointer-events.points.preservealpha.preserveaspectratio.primitiveunits.r.rx.ry.radius.refx.refy.repeatcount.repeatdur.restart.result.rotate.scale.seed.shape-rendering.slope.specularconstant.specularexponent.spreadmethod.startoffset.stddeviation.stitchtiles.stop-color.stop-opacity.stroke-dasharray.stroke-dashoffset.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-opacity.stroke.stroke-width.style.surfacescale.systemlanguage.tabindex.tablevalues.targetx.targety.transform.transform-origin.text-anchor.text-decoration.text-orientation.text-rendering.textlength.type.u1.u2.unicode.values.vector-effect.viewbox.visibility.version.vert-adv-y.vert-origin-x.vert-origin-y.width.word-spacing.wrap.writing-mode.xchannelselector.ychannelselector.x.x1.x2.xmlns.y.y1.y2.z.zoomandpan`.split(`.`)),Xe=A(`accent.accentunder.align.bevelled.close.columnalign.columnlines.columnspacing.columnspan.denomalign.depth.dir.display.displaystyle.encoding.fence.frame.height.href.id.largeop.length.linethickness.lquote.lspace.mathbackground.mathcolor.mathsize.mathvariant.maxsize.minsize.movablelimits.notation.numalign.open.rowalign.rowlines.rowspacing.rowspan.rspace.rquote.scriptlevel.scriptminsize.scriptsizemultiplier.selection.separator.separators.stretchy.subscriptshift.supscriptshift.symmetric.voffset.width.xmlns`.split(`.`)),Ze=A([`xlink:href`,`xml:id`,`xlink:title`,`xml:space`,`xmlns:xlink`]),Qe=j(/{{[\w\W]*|^[\w\W]*}}/g),$e=j(/<%[\w\W]*|^[\w\W]*%>/g),et=j(/\${[\w\W]*/g),tt=j(/{{|}}|\${|<%|%>/),nt=j(/[^\t\n\f\r ]/),rt=j(/\u0000/g),it=j(/^data-[\-\w.\u00B7-\uFFFF]+$/),at=j(/^aria-[\-\w]+$/),ot=j(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),st=j(/^(?:\w+script|data):/i),ct=j(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),lt=j(/^html$/i),ut=j(/^[a-z][.\w]*(-[.\w]+)+$/i),dt=j(/<[/\w!]/g),ft=j(/<[/\w]/g),pt=j(/<[/\w]|^-?>|--!?>|<!-$/g),mt=j(/<\/no(script|embed|frames)/i),ht=j(/\/>/i),gt=j(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),_t=j(/^[\r\n\t ]+/),Y={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},vt=A(K({},[`style`,`script`,`xmp`,`iframe`,`noembed`,`noframes`,`plaintext`,`noscript`])),yt=A(K({},[`textarea`,`title`])),bt=A(K({},[`area`,`base`,`basefont`,`bgsound`,`br`,`col`,`embed`,`frame`,`hr`,`img`,`input`,`keygen`,`link`,`meta`,`param`,`source`,`track`,`wbr`])),xt=function(){return typeof window>`u`?null:window},St=function(e,t){if(typeof e!=`object`||typeof e.createPolicy!=`function`)return null;let n=null,r=`data-tt-policy-suffix`;t&&t.hasAttribute(r)&&(n=t.getAttribute(r));let i=`dompurify`+(n?`#`+n:``);try{return e.createPolicy(i,{createHTML(e){return e},createScriptURL(e){return e}})}catch{return console.warn(`TrustedTypes policy `+i+` could not be created.`),null}},Ct=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},wt=function(e,t,n,r){return V(e,t)&&be(e[t])?K(r.base?Le(r.base):{},e[t],r.transform):n},Tt=function(e,t,n){let r=V(e,t)?e[t]:void 0;return r&&typeof r==`object`?Ie(r):n};function Et(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:xt(),t=e=>Et(e);if(t.version=`3.5.1`,t.removed=[],!e||!e.document||e.document.nodeType!==Y.document||!e.Element)return t.isSupported=!1,t;let n=e.document,r=n,i=r.currentScript,a=e.HTMLTemplateElement,o=e.Node,s=e.Element,c=e.NodeFilter,l=e.DOMParser,u=e.MutationObserver,d=e.trustedTypes,f=s.prototype,p=J(f,`remove`),m=J(f,`removeChild`),ee=J(f,`removeAttributeNode`),te=J(f,`nextSibling`),h=J(f,`childNodes`),g=J(f,`parentNode`),_=J(f,`shadowRoot`),v=J(f,`attributes`),y=o&&o.prototype?J(o.prototype,`nodeType`):null,b=o&&o.prototype?J(o.prototype,`nodeName`):null,ne=o&&o.prototype?J(o.prototype,`ownerDocument`):null,x=function(e){return y?y(e):e.nodeType},S=function(e){return b?b(e):e.nodeName},re=ze(f,`namespaceURI`),ie=function(e){return re?re(e):e.namespaceURI},ae=function(e){return x(e)===Y.element?v(e):null};if(typeof a==`function`){let e=n.createElement(`template`);e.content&&e.content.ownerDocument&&(n=e.content.ownerDocument)}let C,w=``,oe,se=!1,T=0,ce=function(){if(T>0)throw W(`A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.`)},le=function(e){ce(),T++;try{return C.createHTML(e)}finally{T--}},ue=function(e){return C&&Gt?le(e):e},de=function(e){ce(),T++;try{return C.createScriptURL(e)}finally{T--}},fe=function(){return se||=(oe=St(d,i),!0),oe},pe=n,me=pe.implementation,D=pe.createNodeIterator,O=pe.createDocumentFragment,k=pe.getElementsByTagName,N=r.importNode,P=Ct();t.isSupported=typeof E==`function`&&typeof g==`function`&&me&&me.createHTMLDocument!==void 0;let he=Qe,je=$e,Me=et,B=it,Ne=at,Pe=st,H=ct,G=ut,Fe=ot,q=null,Dt=K({},[...Ve,...He,...Ue,...Ge,...qe]),X=null,Ot=K({},[...Je,...Ye,...Xe,...Ze]),Z=null,kt=null,At=null,jt=Object.seal(M(null,{tagCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeCheck:{writable:!0,configurable:!1,enumerable:!0,value:null}})),Mt=!0,Nt=!0,Pt=!1,Ft=!0,It=!1,Lt=!0,Rt=!1,zt=!1,Bt=null,Vt=null,Ht=!1,Ut=!1,Wt=!1,Gt=!1,Kt=!0,qt=!1,Jt=`user-content-`,Yt=!0,Xt=!1,Zt=null,Qt=null,$t=!1,Q=null,en=K({},`annotation-xml.audio.colgroup.desc.foreignobject.head.iframe.math.mi.mn.mo.ms.mtext.noembed.noframes.noscript.plaintext.script.selectedcontent.style.svg.template.thead.title.video.xmp`.split(`.`)),tn=null,nn=K({},[`audio`,`video`,`img`,`source`,`image`,`track`]),rn=null,an=K({},[`alt`,`class`,`for`,`id`,`label`,`name`,`pattern`,`placeholder`,`role`,`summary`,`title`,`value`,`style`,`xmlns`]),on=`http://www.w3.org/1998/Math/MathML`,sn=`http://www.w3.org/2000/svg`,cn=`http://www.w3.org/1999/xhtml`,ln=cn,un=!1,dn=null,fn=K({},[on,sn,cn],De),pn=A(K({},[`mi`,`mo`,`mn`,`ms`,`mtext`])),mn=null,hn=A(K({},[`annotation-xml`])),gn=null,_n=A(M(null)),vn=K({},[`title`,`style`,`font`,`a`,`script`]),yn=null,bn=[`application/xhtml+xml`,`text/html`],$=null,xn=null,Sn=null,Cn=n.createElement(`form`),wn=function(e){return e instanceof RegExp||e instanceof Function},Tn=function(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};(!e||typeof e!=`object`)&&(e={}),e=Ie(e),yn=bn.indexOf(e.PARSER_MEDIA_TYPE)===-1?`text/html`:e.PARSER_MEDIA_TYPE,$=yn===`application/xhtml+xml`?De:R,q=wt(e,`ALLOWED_TAGS`,Dt,{transform:$}),X=wt(e,`ALLOWED_ATTR`,Ot,{transform:$}),dn=wt(e,`ALLOWED_NAMESPACES`,fn,{transform:De}),rn=wt(e,`ADD_URI_SAFE_ATTR`,an,{transform:$,base:an}),tn=wt(e,`ADD_DATA_URI_TAGS`,nn,{transform:$,base:nn}),Q=wt(e,`FORBID_CONTENTS`,en,{transform:$}),kt=wt(e,`FORBID_TAGS`,M(null),{transform:$}),At=wt(e,`FORBID_ATTR`,M(null),{transform:$}),$t=V(e,`USE_PROFILES`)?e.USE_PROFILES&&typeof e.USE_PROFILES==`object`?Ie(e.USE_PROFILES):e.USE_PROFILES:!1,Mt=e.ALLOW_ARIA_ATTR!==!1,Nt=e.ALLOW_DATA_ATTR!==!1,Pt=e.ALLOW_UNKNOWN_PROTOCOLS||!1,Ft=e.ALLOW_SELF_CLOSE_IN_ATTR!==!1,It=e.SAFE_FOR_TEMPLATES||!1,Lt=e.SAFE_FOR_XML!==!1,Rt=e.WHOLE_DOCUMENT||!1,Ut=e.RETURN_DOM||!1,Wt=e.RETURN_DOM_FRAGMENT||!1,Gt=e.RETURN_TRUSTED_TYPE||!1,Ht=e.FORCE_BODY||!1,Kt=e.SANITIZE_DOM!==!1,qt=e.SANITIZE_NAMED_PROPS||!1,Yt=e.KEEP_CONTENT!==!1,Xt=e.IN_PLACE||!1,Fe=Be(e.ALLOWED_URI_REGEXP)?e.ALLOWED_URI_REGEXP:ot,ln=typeof e.NAMESPACE==`string`?e.NAMESPACE:cn,mn=Tt(e,`MATHML_TEXT_INTEGRATION_POINTS`,pn),gn=Tt(e,`HTML_INTEGRATION_POINTS`,hn);let t=Tt(e,`CUSTOM_ELEMENT_HANDLING`,_n);if(Z=M(null),V(t,`tagNameCheck`)&&wn(t.tagNameCheck)&&(Z.tagNameCheck=t.tagNameCheck),V(t,`attributeNameCheck`)&&wn(t.attributeNameCheck)&&(Z.attributeNameCheck=t.attributeNameCheck),V(t,`allowCustomizedBuiltInElements`)&&typeof t.allowCustomizedBuiltInElements==`boolean`&&(Z.allowCustomizedBuiltInElements=t.allowCustomizedBuiltInElements),j(Z),It&&(Nt=!1),Wt&&(Ut=!0),$t&&((V(e,`ALLOWED_TAGS`)||V(e,`ALLOWED_ATTR`))&&typeof console<`u`&&typeof console.warn==`function`&&console.warn(`DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together.`),q=K({},qe),X=M(null),$t.html===!0&&(K(q,Ve),K(X,Je)),$t.svg===!0&&(K(q,He),K(X,Ye),K(X,Ze)),$t.svgFilters===!0&&(K(q,Ue),K(X,Ye),K(X,Ze)),$t.mathMl===!0&&(K(q,Ge),K(X,Xe),K(X,Ze))),jt.tagCheck=null,jt.attributeCheck=null,V(e,`ADD_TAGS`)&&(typeof e.ADD_TAGS==`function`?jt.tagCheck=e.ADD_TAGS:be(e.ADD_TAGS)&&(q===Dt&&(q=Le(q)),K(q,e.ADD_TAGS,$))),V(e,`ADD_ATTR`)&&(typeof e.ADD_ATTR==`function`?jt.attributeCheck=e.ADD_ATTR:be(e.ADD_ATTR)&&(X===Ot&&(X=Le(X)),K(X,e.ADD_ATTR,$))),V(e,`ADD_FORBID_CONTENTS`)&&be(e.ADD_FORBID_CONTENTS)&&(Q===en&&(Q=Le(Q)),K(Q,e.ADD_FORBID_CONTENTS,$)),Yt&&(q[`#text`]=!0),Rt&&K(q,[`html`,`head`,`body`]),q.table&&(q.tbody=!0,delete kt.tbody),e.TRUSTED_TYPES_POLICY){if(typeof e.TRUSTED_TYPES_POLICY.createHTML!=`function`)throw W(`TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.`);if(typeof e.TRUSTED_TYPES_POLICY.createScriptURL!=`function`)throw W(`TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.`);let t=C;C=e.TRUSTED_TYPES_POLICY;try{w=le(``)}catch(e){throw C=t,e}}else e.TRUSTED_TYPES_POLICY===null?(C=void 0,w=``):(C===void 0&&(C=fe()),C&&typeof w==`string`&&(w=le(``)));xn=A(e)},En=K({},[...He,...Ue,...We]),Dn=K({},[...Ge,...Ke]),On=function(e,t,n){return t===cn?e===`svg`:t===on?e===`svg`&&(n===`annotation-xml`||mn[n]):!!En[e]},kn=function(e,t,n){return t===cn?e===`math`:t===sn?e===`math`&&gn[n]:!!Dn[e]},An=function(e,t,n){return t===sn&&!gn[n]||t===on&&!mn[n]?!1:!Dn[e]&&(vn[e]||!En[e])},jn=function(e){let t=ie(e),n=R(S(e)),r=g(e),i=ln,a=`template`;return r&&x(r)===Y.element&&(i=ie(r),a=R(S(r))),dn[t]?t===sn?On(n,i,a):t===on?kn(n,i,a):t===cn?An(n,i,a):yn===`application/xhtml+xml`:!1},Mn=function(e){ve(t.removed,{element:e}),Jn(e);try{g(e).removeChild(e)}catch{if(p(e),!g(e))throw W(`a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place`)}},Nn=function(e,t,n){try{ee(e,t)}catch{try{e.removeAttribute(n)}catch{}}},Pn=function(e){Rn(e);let t=h(e);t&&F(I(t),t=>{try{m(e,t)}catch{}}),x(e)===Y.element&&In(e,!1)},Fn=function(e,n,r){if(!r)try{r=n.getAttributeNode(e)}catch{r=null}if(ve(t.removed,{attribute:r||null,from:n}),r)Nn(n,r,e);else try{n.removeAttribute(e)}catch{}if(e===`is`)if(Ut||Wt)try{Mn(n)}catch{}else try{n.setAttribute(e,``)}catch{}},In=function(e,t){let n=v(e);if(n)for(let r=n.length-1;r>=0;--r){let i=n[r],a=i&&i.name;typeof a==`string`&&!(t&&X[$(a)])&&Nn(e,i,a)}},Ln=function(e,t){let n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:!1,r=[e];for(;r.length>0;){let e=r.pop();if(t(e)===!1)continue;if(n&&x(e)===Y.element){let t=_(e);or(t)&&r.push(t)}let i=h(e);if(i)for(let e=i.length-1;e>=0;--e)r.push(i[e])}},Rn=function(e){Ln(e,e=>{x(e)===Y.element&&In(e,!0)})},zn=function(e){let t=[];return Ln(e,e=>{t.push(e)},!0),t},Bn=function(e){let t=null;return u&&F(e,e=>{x(e)===Y.element&&$(S(e))===`selectedcontent`&&(t||=new u(()=>void 0),t.observe(e,{childList:!0}))}),t},Vn=function(e){F(e.takeRecords(),e=>{F(e.addedNodes,Rn),F(e.removedNodes,Rn)}),e.disconnect()},Hn=function(e,t){let n=xe();F(zn(e),e=>{x(e)===Y.element&&Se(n,e)}),F(t,e=>{x(e)===Y.element&&!Ce(n,e)&&In(e,!0)})},Un=function(e,n){let r=!1;return F(t.removed,t=>{t.element&&(r||=t.element===e,Rn(t.element))}),Hn(e,n),r},Wn=function(e,t){Pn(e),Un(e,t)},Gn=function(e,t){let n=Zt,r=null,i=()=>(r||(r=xe(),F(t,e=>{Se(r,e)})),r);for(let t=0;;t++){let r=zn(e),a=[e],o=!1;if(F(r,e=>{x(e)===Y.documentFragment?ve(a,e):!o&&!Ce(n,e)&&(o=Ce(i(),e))}),!o)return;if(t>=8)throw W(`the tree kept changing during in-place sanitization; refusing to return it`);F(a,(t,n)=>{Kn(t,n>0,e,i())})}},Kn=function(e,t,n,r){let i=Qn(e),a;for(;a=i.nextNode();)!Ce(r,a)||Ce(Zt,a)||(t&&cr(P.uponSanitizeShadowNode,a,null),Cr(a,n))},qn=function(e){if(!Zt)return;Se(Zt,e);let t=Te(Qt,e);if(t!==void 0){if(t>=8)throw W(`the tree kept changing during in-place sanitization; refusing to return it`);Ee(Qt,e,t+1)}},Jn=function(e){Zt&&(we(Zt,e),Te(Qt,e)===void 0&&Ee(Qt,e,0))},Yn=function(e,t){return Lt?e===`patchsrc`?!0:e===`for`&&t!==`label`&&t!==`output`:!1},Xn=function(e){Lt&&Ln(e,e=>{let t=x(e);if(t===Y.processingInstruction||t===Y.comment&&U(ft,e.data)){try{p(e)}catch{}return!1}if(t===Y.element){let t=e,n=$(S(e));try{t.hasAttribute&&t.hasAttribute(`patchsrc`)&&t.removeAttribute(`patchsrc`),t.hasAttribute&&t.hasAttribute(`for`)&&Yn(`for`,n)&&t.removeAttribute(`for`)}catch{}}return!0})},Zn=function(e){let t=null,r=null;if(Ht)e=`<remove></remove>`+e;else{let t=Oe(e,_t);r=t&&t[0]}yn===`application/xhtml+xml`&&ln===cn&&(e=`<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>`+e+`</body></html>`);let i=C?le(e):e;if(ln===cn)try{t=new l().parseFromString(i,yn)}catch{}if(!t||!t.documentElement){t=me.createDocument(ln,`template`,null);try{t.documentElement.innerHTML=un?w:i}catch{}}let a=t.body||t.documentElement;return e&&r&&a.insertBefore(n.createTextNode(r),a.childNodes[0]||null),ln===cn?k.call(t,Rt?`html`:`body`)[0]:Rt?t.documentElement:a},Qn=function(e){let t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,n=ne?ne(e):e.ownerDocument;return D.call(n||e,e,(t?0:c.SHOW_ELEMENT)|c.SHOW_COMMENT|c.SHOW_TEXT|c.SHOW_PROCESSING_INSTRUCTION|c.SHOW_CDATA_SECTION,null)},$n=function(e){return e=z(e,he,` `),e=z(e,je,` `),e=z(e,Me,` `),e},er=function(e){rr(e);let t=e.querySelectorAll?.call(e,`template`);t&&F(t,e=>{or(e.content)&&er(e.content)})},tr=K({},[`caption`,`colgroup`,`col`,`thead`,`tbody`,`tfoot`,`tr`,`td`,`th`,`style`,`script`,`template`]),nr=function(e){if(yn===`application/xhtml+xml`)return;let t=e.querySelectorAll?.call(e,`table,tbody,thead,tfoot,tr,colgroup`);!t||t.length===0||F(t,t=>{F(I(h(t)),n=>{let r=x(n);if(!(r===Y.text?U(nt,n.data):r===Y.element&&!tr[R(S(n))]))return;let i=t;for(;i&&R(S(i))!==`table`;)i=i===e?null:g(i);let a=i&&i!==e?g(i):null;if(a)try{a.insertBefore(n,i)}catch{}})})},rr=function(e){nr(e),e.normalize();let t=Qn(e,!0),n=null,r=t.nextNode();for(;r;){let e=r.data;if(U(rt,e)&&(e=z(e,rt,``),r.data=e),U(tt,e)&&(e=$n(e),r.data=e),e&&x(r)===Y.text){if(n){let t=n.data;U(tt,t[t.length-1]+e[0])&&(n.data=$n(t+e[0]))}n=r}r=t.nextNode()}},ir=function(e){let t=b?b(e):null;return typeof t!=`string`||$(t)!==`form`?!1:typeof e.nodeName!=`string`||typeof e.textContent!=`string`||typeof e.removeChild!=`function`||e.attributes!==v(e)||typeof e.removeAttribute!=`function`||typeof e.removeAttributeNode!=`function`||typeof e.getAttributeNode!=`function`||typeof e.setAttribute!=`function`||typeof e.namespaceURI!=`string`||typeof e.insertBefore!=`function`||typeof e.hasChildNodes!=`function`||e.nodeType!==y(e)||e.childNodes!==h(e)},ar=function(e){if(!y||typeof e!=`object`||!e)return null;try{let t=y(e);return typeof t==`number`?t:null}catch{return null}},or=function(e){return ar(e)===Y.documentFragment},sr=function(e){return ar(e)!==null};function cr(e,n,r){e.length!==0&&F(e,e=>{e.call(t,n,r,xn)})}let lr=function(e,t){let n=!!bt[t],r=!!vt[t];return!n&&!r&&!yt[t]||ie(e)!==cn?!1:n?e.hasChildNodes():sr(e.firstElementChild)?!0:r&&typeof e.textContent==`string`&&U(dt,e.textContent)},ur=function(e,t,n,r){return!!(Lt&&n===Y.element&&!(t===`body`&&g(e)===r)&&e.hasChildNodes()&&!sr(e.firstElementChild)&&U(dt,e.textContent)&&U(dt,e.innerHTML)||Lt&&n===Y.element&&lr(e,t)||n===Y.processingInstruction||Lt&&n===Y.comment&&U(pt,e.data))},dr=function(e,t){return e instanceof RegExp?U(e,t):e instanceof Function?!!e(t,...[...arguments].slice(2)):!1},fr=function(e,t,n){if(!kt[t]&&vr(t)&&dr(Z.tagNameCheck,t))return!1;if(Yt&&!Q[t]&&!Q[R(t)]){let t=g(e),r=h(e);if(r&&t&&e!==n){let n=r.length;for(let i=n-1;i>=0;--i)t.insertBefore(r[i],te(e))}}return Mn(e),!0},pr=function(e,t,n,r){return e.length===0?t:t===n||t===r?Le(t):t},mr=function(e,t){return e===t||g(e)!==null?!1:(Xt&&Rn(e),Jn(e),!0)},hr=function(e,n){if(qn(e),cr(P.beforeSanitizeElements,e,null),mr(e,n))return!0;if(ir(e))return Mn(e),!0;let r=$(S(e)),i=x(e);if(q=pr(P.uponSanitizeElement,q,Dt,Bt),cr(P.uponSanitizeElement,e,{tagName:r,allowedTags:q}),mr(e,n))return!0;if(ur(e,r,i,n))return Mn(e),!0;if((kt[r]||!(jt.tagCheck instanceof Function&&jt.tagCheck(r))&&!q[r])&&fr(e,r,n))return!0;if(i===Y.element&&!jn(e)||(r===`noscript`||r===`noembed`||r===`noframes`)&&U(mt,e.innerHTML))return Mn(e),!0;if(It&&i===Y.text){let n=e.textContent,r=$n(n);n!==r&&(ve(t.removed,{element:e.cloneNode()}),e.textContent=r)}return cr(P.afterSanitizeElements,e,null),mr(e,n)},gr=function(e,t,r){if(At[t]||Yn(t,e)||Kt&&(t===`id`||t===`name`)&&(r in n||r in Cn))return!1;let i=X[t]||jt.attributeCheck instanceof Function&&jt.attributeCheck(t,e);if(Nt&&U(B,t)||Mt&&U(Ne,t))return!0;if(!i)return vr(e)&&dr(Z.tagNameCheck,e)&&dr(Z.attributeNameCheck,t,e)||t===`is`&&Z.allowCustomizedBuiltInElements&&dr(Z.tagNameCheck,r);if(rn[t])return!0;let a=z(r,H,``);return U(Fe,a)||(t===`src`||t===`xlink:href`||t===`href`)&&e!==`script`&&ke(r,`data:`)===0&&tn[e]||Pt&&!U(Pe,a)?!0:!r},_r=K({},[`annotation-xml`,`color-profile`,`font-face`,`font-face-format`,`font-face-name`,`font-face-src`,`font-face-uri`,`missing-glyph`]),vr=function(e){return!_r[R(e)]&&U(G,e)},yr=function(e,t,n,r){if(C&&typeof d==`object`&&typeof d.getAttributeType==`function`&&!n)switch(d.getAttributeType(e,t)){case`TrustedHTML`:return le(r);case`TrustedScriptURL`:return de(r)}return r},br=function(e,t,n,r){try{return n?e.setAttributeNS(n,t,r):e.setAttribute(t,r),ir(e)?(Mn(e),!1):!0}catch{return Fn(t,e),!1}},xr=function(e,t){return Lt&&U(gt,t)?!0:R(e)===`attributename`&&ke(t,`href`)!==-1},Sr=function(e,n){if(cr(P.beforeSanitizeAttributes,e,null),mr(e,n))return;let r=ae(e);if(!r||ir(e))return;X=pr(P.uponSanitizeAttribute,X,Ot,Vt);let i={attrName:``,attrValue:``,keepAttr:!0,allowedAttributes:X,forceKeepAttr:void 0},a=r.length,o=$(S(e));for(;a--;){let n=r[a];if(!n)continue;let s=n.name,c=n.namespaceURI,l=n.value,u=$(s),d=l,f=s===`value`?d:Ae(d),p=!1;if(i.attrName=u,i.attrValue=f,i.keepAttr=!0,i.forceKeepAttr=void 0,cr(P.uponSanitizeAttribute,e,i),f=i.attrValue,qt&&(u===`id`||u===`name`)&&ke(f,Jt)!==0&&(Fn(s,e,n),f=Jt+f,p=!0),xr(s,f)){Fn(s,e,n);continue}if(!i.forceKeepAttr){if(!i.keepAttr){Fn(s,e,n);continue}if(!Ft&&U(ht,f)){Fn(s,e,n);continue}if(It&&(f=$n(f)),!gr(o,u,f)){Fn(s,e,n);continue}f=yr(o,u,c,f),f!==d&&br(e,s,c,f)&&p&&_e(t.removed)}}cr(P.afterSanitizeAttributes,e,null),mr(e,n)},Cr=function(e,t){hr(e,t),Sr(e,t),or(e.content)&&wr(e.content)},wr=function(e){let t=null,n=Qn(e);for(cr(P.beforeSanitizeShadowDOM,e,null);t=n.nextNode();)if(cr(P.uponSanitizeShadowNode,t,null),Cr(t,e),x(t)===Y.element){let e=_(t);or(e)&&(Tr(e),wr(e))}It&&rr(e),cr(P.afterSanitizeShadowDOM,e,null)},Tr=function(e){let t=[{node:e,shadow:null}];for(;t.length>0;){let e=t.pop();if(e.shadow){wr(e.shadow);continue}let n=e.node,r=x(n)===Y.element,i=h(n);if(i)for(let e=i.length-1;e>=0;--e)t.push({node:i[e],shadow:null});if(r){let e=b?b(n):null;if(typeof e==`string`&&$(e)===`template`){let e=n.content;or(e)&&t.push({node:e,shadow:null})}}if(r){let e=_(n);or(e)&&t.push({node:null,shadow:e},{node:e,shadow:null})}}},Er=function(e){let n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},i=null,a=null,o=null,s=null;if(un=!e,un&&(e=`<!-->`),typeof e!=`string`&&!sr(e)&&(e=Re(e),typeof e!=`string`))throw W(`dirty is not a string, aborting`);if(!t.isSupported)return e;zt?(q=Bt,X=Vt):Tn(n),Sn=xn,t.removed=[];let c=Xt&&typeof e!=`string`&&sr(e),l=[],u=Zt,d=Qt;if(c){Xn(e),l=zn(e);let t=S(e);if(typeof t==`string`){let n=$(t);if(!q[n]||kt[n])throw Wn(e,l),W(`root node is forbidden and cannot be sanitized in-place`)}if(ir(e))throw Wn(e,l),W(`root node is clobbered and cannot be sanitized in-place`);Zt=xe(),Qt=L()}else if(sr(e)){i=Zn(`<!---->`);let t=i.ownerDocument;a=t.importNode(e,!0);let n=a.nodeType===Y.element&&ie(a)===cn;n&&t.body&&a.nodeName===`BODY`?(t.documentElement.replaceChild(a,t.body),i=a):n&&a.nodeName===`HTML`?(t.replaceChild(a,t.documentElement),i=a):i.appendChild(a),Tr(i)}else{if(!Ut&&!It&&!Rt&&e.indexOf(`<`)===-1)return ue(e);if(i=Zn(e),!i)return Ut?null:Gt?w:``}i&&Ht&&Mn(i.firstChild);let f=c?e:i,p=null;try{c&&(p=Bn(l),Tr(e));let t=Qn(f);for(;o=t.nextNode();)Cr(o,f);c&&Gn(e,l)}catch(t){throw c&&Wn(e,l),t}finally{p&&Vn(p),Zt=u,Qt=d}if(c){if(Un(e,l))throw W(`a node selected for removal could not be safely returned; refusing to sanitize in place`);return It&&er(e),e}if(Ut){if(It&&er(i),Wt)for(s=O.call(i.ownerDocument);i.firstChild;)s.appendChild(i.firstChild);else s=i;return(X.shadowroot||X.shadowrootmode)&&(s=N.call(r,s,!0)),s}It&&rr(i);let m=Rt?i.outerHTML:i.innerHTML;return Rt&&q[`!doctype`]&&i.ownerDocument&&i.ownerDocument.doctype&&i.ownerDocument.doctype.name&&U(lt,i.ownerDocument.doctype.name)&&(m=`<!DOCTYPE `+i.ownerDocument.doctype.name+`>
`+m),ue(m)};return t.sanitize=function(e){let n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},r=Sn,i=q,a=X,o=t.removed;Sn=null;try{return Er(e,n)}finally{Sn=r,r&&(zt||Tn(r),q=i,X=a,t.removed=o)}},t.setConfig=function(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};Tn(e),zt=!0,Bt=q,Vt=X},t.clearConfig=function(){xn=null,zt=!1,Bt=null,Vt=null,C=oe,w=``},t.isValidAttribute=function(e,t,n){xn||Tn({});let r=$(e),i=$(t);return typeof n==`string`&&(xr(t,n)||!Ft&&U(ht,n))?!1:gr(r,i,n)},t.addHook=function(e,t){typeof t==`function`&&V(P,e)&&ve(P[e],t)},t.removeHook=function(e,t){if(V(P,e)){if(t!==void 0){let n=ge(P[e],t);return n===-1?void 0:ye(P[e],n,1)[0]}return _e(P[e])}},t.removeHooks=function(e){V(P,e)&&(P[e]=[])},t.removeAllHooks=function(){P=Ct()},t}var Dt=Et();function X(e){for(let t of e.querySelectorAll(`select, input`)){let n=t.getAttribute(`name`)||t.getAttribute(`data-target`),r=n?e.getElementById(n):null,i=r?[...r.querySelectorAll(`.eq u`)].map(e=>e.textContent??``):[];if(i.length){let e=i.join(`;`);if(t instanceof HTMLSelectElement)for(let n of t.options)n.toggleAttribute(`selected`,n.value===e);else(t.type===`radio`||t.type===`checkbox`)&&t.toggleAttribute(`checked`,t.value===e)}t.disabled=!0}}var Ot=/^(Symbols|CSS|SVG|Markdown|HTML|Format Strings|Metadata|Operators)/,Z=/^[#$]?[\p{L}_][\p{L}\p{N}_]*/u;function kt(e){return e.includes(`§`)||!e.startsWith(`#`)?e:e.replace(/^#for i = 1 : n/,()=>`#for § = § : §`).replace(/\b(?:name|param)\$/g,()=>`§$`).replace(/\b(?:expression|condition|count|filename|spec|path)\b/g,()=>`§`)}function At(e){let t=new Set;for(let n of e){let e=Z.exec(n.insert)?.[0];e&&n.insert!==e&&t.add(e)}let n=[],r=new Set;for(let i of e){let e=Z.exec(i.insert)?.[0];if(!e||Ot.test(i.category??``)||r.has(i.insert)||i.insert===e&&e.startsWith(`#`)&&t.has(e))continue;r.add(i.insert);let a=i.parameters?.map(e=>e.name)??[],o=i.label||(a.length&&/^\p{L}/u.test(e)?`${e}(${a.join(`; `)})`:void 0);n.push({label:e,insert:kt(i.insert),display:o,detail:i.description||i.category||``})}return n}function jt(e,t){let n=e=>e.split(/[\\/]+/).filter(Boolean),r=n(e),i=n(t),a=0;for(;a<r.length&&a<i.length&&r[a].toLowerCase()===i[a].toLowerCase();)a++;if(a===0)return t;let o=r.slice(a).map(()=>`..`);return(o.length?o:[`.`]).concat(i.slice(a)).join(`\\`)}var Mt={class:`bar`},Nt=[`disabled`],Pt=[`disabled`],Ft=[`title`],It={key:0,class:`message error`,role:`alert`},Lt={key:1,class:`message`},Rt={key:2,role:`tree`,"aria-label":`Folder contents`},zt=[`aria-expanded`,`aria-selected`],Bt=[`title`,`onClick`,`onDblclick`,`onContextmenu`],Vt={class:`twisty`,"aria-hidden":`true`},Ht={class:`kind`,"aria-hidden":`true`},Ut={class:`name`},Wt={key:0,class:`message`},Gt={key:0,role:`none`},Kt={key:1,role:`none`},qt={role:`none`},Jt={role:`none`},Yt={key:4,class:`notice`,role:`status`},Xt=C(y({__name:`FileBrowser`,props:{current:{},folder:{}},emits:[`open`],setup(r,{emit:s}){let c=r,p=s,m=e(``),ee=e(),te=e(``),h=e(!1),g=e(``),_=e(new Set),y=e(new Map),b=e(),ne,S=u(()=>m.value.split(/[\\/]/).filter(Boolean).pop()||m.value||`No folder`),ie=u(()=>c.folder||m.value),ae=u(()=>{let e=[],t=(n,r)=>{for(let i of y.value.get(n)??[])e.push({entry:i,depth:r}),i.isDirectory&&_.value.has(i.path)&&t(i.path,r+1)};return t(m.value,0),e});async function C(e){let t=window.location.origin,n=await fetch(`${t}/api/calcpad/local-files/list`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({path:e})});if(!n.ok){te.value=n.status===501?`The file browser needs the Windows WYSIWYG launcher.`:await n.text();return}return te.value=``,n.json()}async function se(e){h.value=!0;try{let t=await C(e);if(!t)return;m.value=t.path,ee.value=t.parent??void 0,_.value=new Set,y.value=new Map([[t.path,t.entries]])}catch(e){te.value=`Unable to read folder: ${e instanceof Error?e.message:String(e)}`}finally{h.value=!1}}async function T(e){try{let t=await C(e);t&&(y.value=new Map(y.value).set(e,t.entries))}catch(e){te.value=`Unable to read folder: ${e instanceof Error?e.message:String(e)}`}}async function ce(){if(!m.value)return;let e=[..._.value];await se(m.value);for(let t of e)!y.value.get(t)&&![...y.value.values()].some(e=>e.some(e=>e.path===t))||(_.value=new Set(_.value).add(t),await T(t))}async function le(e){if(!e.isDirectory)return;let t=new Set(_.value);t.has(e.path)?t.delete(e.path):(t.add(e.path),y.value.has(e.path)||await T(e.path)),_.value=t}let ue=e=>!e.isDirectory&&/\.cpd$/i.test(e.name);function de(e){ue(e)?p(`open`,e.path):e.isDirectory&&le(e)}function fe(e){return ie.value?jt(ie.value,e):e}function E(e,t){b.value={x:e.clientX,y:e.clientY,entry:t}}function pe(e){let t=b.value.entry;b.value=void 0,e(t)}async function me(e,t){try{await navigator.clipboard.writeText(e)}catch{let t=document.createElement(`textarea`);t.value=e,document.body.appendChild(t),t.select(),document.execCommand(`copy`),t.remove()}g.value=`Copied ${t} path`,clearTimeout(ne),ne=setTimeout(()=>{g.value=``},2e3)}o(()=>c.folder,e=>{e&&e!==m.value&&se(e)},{immediate:!0});let D=()=>{b.value=void 0};return window.addEventListener(`click`,D),window.addEventListener(`blur`,D),a(()=>{window.removeEventListener(`click`,D),window.removeEventListener(`blur`,D),clearTimeout(ne)}),(e,a)=>(l(),i(`section`,{class:`browser`,"aria-label":`File browser`,onClick:a[6]||=e=>b.value=void 0,onKeydown:a[7]||=f(e=>b.value=void 0,[`esc`])},[n(`div`,Mt,[n(`button`,{type:`button`,title:`Parent folder`,"aria-label":`Parent folder`,disabled:!ee.value,onClick:a[0]||=e=>ee.value&&se(ee.value)},[...a[8]||=[n(`svg`,{viewBox:`0 0 24 24`,"aria-hidden":`true`},[n(`path`,{d:`M12 19V5M5 12l7-7 7 7`})],-1)]],8,Nt),n(`button`,{type:`button`,title:`Refresh`,"aria-label":`Refresh files`,disabled:!m.value,onClick:ce},[...a[9]||=[n(`svg`,{viewBox:`0 0 24 24`,"aria-hidden":`true`},[n(`path`,{d:`M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15`})],-1)]],8,Pt),n(`span`,{class:`root`,title:m.value},v(S.value),9,Ft)]),te.value?(l(),i(`p`,It,v(te.value),1)):m.value?(l(),i(`ul`,Rt,[(l(!0),i(oe,null,t(ae.value,e=>(l(),i(`li`,{key:e.entry.path,role:`treeitem`,"aria-expanded":e.entry.isDirectory?_.value.has(e.entry.path):void 0,"aria-selected":e.entry.path===r.current},[n(`button`,{type:`button`,class:x({current:e.entry.path===r.current}),style:re({paddingLeft:`${e.depth*14+6}px`}),title:e.entry.path,onClick:w(t=>le(e.entry),[`stop`]),onDblclick:w(t=>de(e.entry),[`stop`]),onContextmenu:w(t=>E(t,e.entry),[`prevent`,`stop`])},[n(`span`,Vt,v(e.entry.isDirectory?_.value.has(e.entry.path)?`▾`:`▸`:``),1),n(`span`,Ht,v(e.entry.isDirectory?`📁`:/\.cpd$/i.test(e.entry.name)?`📄`:`▫`),1),n(`span`,Ut,v(e.entry.name),1)],46,Bt)],8,zt))),128)),h.value?(l(),i(`li`,Wt,`Loading…`)):d(``,!0)])):(l(),i(`p`,Lt,`Open or save a worksheet to browse its folder.`)),b.value?(l(),i(`ul`,{key:3,class:`menu`,role:`menu`,"aria-label":`File actions`,style:re({left:`${b.value.x}px`,top:`${b.value.y}px`}),onClick:a[5]||=w(()=>{},[`stop`])},[ue(b.value.entry)?(l(),i(`li`,Gt,[n(`button`,{type:`button`,role:`menuitem`,onClick:a[1]||=e=>pe(e=>de(e))},`Open`)])):d(``,!0),b.value.entry.isDirectory?(l(),i(`li`,Kt,[n(`button`,{type:`button`,role:`menuitem`,onClick:a[2]||=e=>pe(e=>se(e.path))},`Open as root`)])):d(``,!0),n(`li`,qt,[n(`button`,{type:`button`,role:`menuitem`,onClick:a[3]||=e=>pe(e=>me(e.path,`absolute`))},`Copy absolute path`)]),n(`li`,Jt,[n(`button`,{type:`button`,role:`menuitem`,onClick:a[4]||=e=>pe(e=>me(fe(e.path),`relative`))},`Copy relative path`)])],4)):d(``,!0),g.value?(l(),i(`p`,Yt,v(g.value),1)):d(``,!0)],32))}}),[[`__scopeId`,`data-v-bb473f4c`]]),Zt={class:`icon`,viewBox:`0 0 24 24`,"aria-hidden":`true`,focusable:`false`},Qt=[`d`],$t=`M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8`,Q=C(y({__name:`ToolIcon`,props:{name:{}},setup(e){let n={new:[`M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z`,`M14 2v6h6M12 12v6M9 15h6`],open:[`M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z`],save:[$t],saveAs:[`M17 11V8l-5-5H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6M7 3v5h8M7 21v-6h4`,`M18 14v8M14 18h8`],download:[`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,`M7 10l5 5 5-5M12 15V3`],pdf:[`M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z`,`M14 2v6h6M8 13h8M8 17h8`],image:[`M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z`,`M8.5 7.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z`,`M21 15l-5-5L5 21`],table:[`M3 3h18v18H3z`,`M3 9h18M3 15h18M9 3v18M15 3v18`],help:[`M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z`,`M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01`],keyboard:[`M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z`,`M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 15h10`],paneLeft:[`M3 3h18v18H3z`,`M9 3v18`],paneRight:[`M3 3h18v18H3z`,`M15 3v18`],close:[`M18 6L6 18M6 6l12 12`]};return(r,a)=>(l(),i(`svg`,Zt,[(l(!0),i(oe,null,t(n[e.name],(e,t)=>(l(),i(`path`,{key:t,d:e},null,8,Qt))),128))]))}}),[[`__scopeId`,`data-v-56768487`]]),en={maxLevel:3,auto:!0},tn=720,nn=912;function rn(e){if(!/<script\b[^>]*\bsrc\s*=\s*["'](?:[^"']*[\\/])?toc\.js(?:[?#][^"']*)?["']/i.test(e))return;let t=e.indexOf(`makeList`);if(t<0||e.lastIndexOf(`<script`,t)<e.lastIndexOf(`<\/script`,t))return;let n=/^makeList\s*\(\s*\{([^{}]*)\}\s*\)/.exec(e.slice(t,t+1e3));if(!n)return;let r=n[1],i=/["']?target["']?\s*:\s*["']([^"']+)["']/.exec(r)?.[1]??`#toc`,a=/["']?parent["']?\s*:\s*["']([^"']+)["']/.exec(r)?.[1]??`article`,o=Number(/["']?maxLevel["']?\s*:\s*(\d+)/.exec(r)?.[1]??3);if(!(i!==`#toc`||a.toLowerCase()!==`article`||o<1||o>6))return{maxLevel:o}}function an(e,t){if(!t)return;let n=e.querySelector(`#toc`),r=e.querySelector(`article`)??(t.auto?e.body:null);if(!r||n?.querySelector(`ul, ol`)||t.auto&&n)return;let i=r.querySelectorAll(`h1, h2, h3, h4, h5, h6, a1, a2, a3`);if(!n){let r=[...i].find(e=>Number(e.tagName[1])<=t.maxLevel);if(!r)return;n=e.createElement(`div`),n.id=`toc`;let a=(r.closest(`[data-source-line]`)??e.querySelector(`[data-source-line]`))?.getAttribute(`data-source-line`);a&&n.setAttribute(`data-source-line`,a),n.setAttribute(`style`,`break-after:page;page-break-after:always;margin:0 0 1em`);let o=e.createElement(`p`);o.setAttribute(`style`,`font-size:1.4em;font-weight:bold;margin:0.5em 0`),o.textContent=`Contents`,n.appendChild(o),r.before(n)}let a=[0,0,0,0,0,0,0],o=[0,0,0,0,0,0,0],s=e.createElement(`ul`);s.style.paddingLeft=`0px`;let c=1;for(let n of i){let r=n.tagName.toLowerCase(),i=Number(r[1]);if(i>t.maxLevel)continue;let l=r[0]===`a`,u=l?o:a;u[i]++,u.fill(0,i+1);let d=l?i===1?`Appendix ${String.fromCharCode(64+u[1])}`:`${String.fromCharCode(64+u[1])}${u[2]}${i===3?`.${u[3]}`:``}`:u.slice(1,i+1).join(`.`);if(!n.id){let t;do t=`wysiwyg-toc-${c++}`;while(e.getElementById(t));n.id=t}let f=e.createElement(`li`);f.style.marginLeft=`${(i-1)*20}px`;let p=e.createElement(`a`);if(p.href=`#${n.id}`,p.textContent=`${d}. ${(n.textContent??``).trim()}`,f.appendChild(p),t.auto){f.style.cssText+=`;display:flex;align-items:baseline;list-style:none`;let t=e.createElement(`span`);t.setAttribute(`style`,`flex:1;border-bottom:1px dotted #888;margin:0 4px`);let n=e.createElement(`span`);n.className=`toc-page`,n.title=`Estimated page number`,n.textContent=`–`,f.append(t,n)}s.appendChild(f)}s.childElementCount&&n.appendChild(s)}async function on(e){let t=[...e.querySelectorAll(`#toc .toc-page`)];if(!t.length)return;let n=window.document.createElement(`iframe`);n.setAttribute(`sandbox`,`allow-same-origin`),n.setAttribute(`aria-hidden`,`true`),n.style.cssText=`position:fixed;left:-10000px;top:0;width:${tn}px;height:${nn}px;border:0;visibility:hidden`;let r=new Promise(e=>{n.onload=()=>e()});n.srcdoc=`<!doctype html>\n${e.documentElement.outerHTML}`,window.document.body.appendChild(n);try{await r;let e=n.contentDocument,i=n.contentWindow;if(!e||!i)return;await Promise.race([Promise.all([...e.images].filter(e=>!e.complete).map(e=>new Promise(t=>{e.onload=e.onerror=()=>t()}))),new Promise(e=>setTimeout(e,5e3))]);let a=[],o=e=>[`page`,`always`,`left`,`right`].includes(e);for(let t of e.body.querySelectorAll(`*`)){let e=i.getComputedStyle(t),n=o(e.breakBefore)||o(e.getPropertyValue(`page-break-before`)),r=o(e.breakAfter)||o(e.getPropertyValue(`page-break-after`));if(!n&&!r)continue;let s=t.getBoundingClientRect();n&&a.push({y:s.top+i.scrollY,rank:0}),r&&a.push({y:s.bottom+i.scrollY,rank:2})}for(let n of t){let t=n.parentElement?.querySelector(`a`)?.getAttribute(`href`)?.slice(1),r=t?e.getElementById(t):null;r&&a.push({y:r.getBoundingClientRect().top+i.scrollY,rank:1,slot:n})}a.sort((e,t)=>e.y-t.y||e.rank-t.rank);let s=0,c=new Map;for(let e of a){let t=e.y+s;if(e.slot)c.set(e.slot,Math.floor((t+2)/nn)+1);else{let e=t%nn;t>2&&e>2&&(s+=nn-e)}}for(let[e,t]of c)e.textContent=String(t)}finally{n.remove()}}var sn=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<style>/* CALCPAD_RENDER_CSS */</style>
<style>
  body { position: relative; margin: 0; padding: 24px; color: #172033; background: white; font: 16px/1.5 system-ui, sans-serif; }
  #rows { margin-left: 3.5em; }
  #line-numbers { position: absolute; left: 24px; top: 0; width: 2.7em; pointer-events: none; }
  .line-number { position: absolute; right: 0; color: #788493; font: 12px/1.8 Consolas, monospace; }
  #page-breaks { position: absolute; left: 0; right: 0; top: 0; pointer-events: none; z-index: 1; }
  .page-break-marker { position: absolute; left: 0; right: 0; height: 0; border-top: 2px dashed #d9480f; }
  .page-break-marker::after { content: 'PAGE BREAK'; position: absolute; right: 12px; top: -10px; padding: 1px 8px; border-radius: 9px; background: #d9480f; color: white; font: 600 10px/16px system-ui, sans-serif; letter-spacing: 0.06em; }
  /* Rendered output is placed directly in <main> so CSS counters see the same sibling structure as a printed worksheet. */
  [data-row]:hover, [data-row]:focus { box-shadow: -4px 0 0 #9fb6da; outline: none; }
  :where([data-row]) :where(p, h1, h2, h3, h4), :where(p, h1, h2, h3, h4)[data-row] { margin: 0.3em 0; }
  :where([data-row]) h1, h1:where([data-row]) { font-size: 1.65em; }
  :where([data-row]) h2, h2:where([data-row]) { font-size: 1.3em; }
  :where([data-row]) :is(img, svg), :is(img, svg):where([data-row]) { max-width: 100%; height: auto; }
  [data-row] textarea { display: block; box-sizing: border-box; width: 100%; min-height: 2.2em; resize: vertical; font: 14px/1.5 Consolas, monospace; border: 1px solid #477ec4; border-radius: 4px; padding: 5px 7px; color: #172033; }
  .pending [data-row]:not(.editing) { visibility: hidden; }
  .empty { color: #999; min-height: 1.5em; }
  .control-empty { color: #536178; font: 12px system-ui, sans-serif; }
  .table-tools { color: #8a8f98; font: 12px system-ui, sans-serif; cursor: pointer; width: max-content; }
  .flash { background: #fff3b0; transition: background 1s; }
  .editing { position: relative; }
  .suggest { position: absolute; left: 0; top: 100%; z-index: 10; min-width: 260px; max-width: 480px; background: #fff; border: 1px solid #b7c3d6; box-shadow: 0 4px 12px rgba(0,0,0,.18); font: 13px system-ui, sans-serif; }
  .suggest-item { display: flex; gap: 12px; justify-content: space-between; padding: 3px 8px; cursor: pointer; white-space: nowrap; }
  .suggest-item[aria-selected="true"] { background: #dbe8fb; }
  .suggest-item small { color: #6b7789; overflow: hidden; text-overflow: ellipsis; }
  [data-table] :is(td, th) { cursor: text; }
  [data-table] :is(td, th) input { box-sizing: border-box; width: 100%; min-width: 6em; font: 13px Consolas, monospace; border: 1px solid #477ec4; border-radius: 3px; padding: 2px 4px; }
  .hidden-line { color: #8a8f98; background: #f8f9fa; font: 13px/1.4 Consolas, monospace; padding: 0 8px; white-space: pre-wrap; overflow-wrap: anywhere; min-height: 1.4em; }
  .source-line { color: #172033; font: 13px/1.4 Consolas, monospace; padding: 0 8px; white-space: pre-wrap; overflow-wrap: anywhere; min-height: 1.4em; }
  .hidden-head { display: block; width: 100%; border: 0; border-radius: 4px; padding: 2px 8px; text-align: left; color: #707780; background: #f1f2f4; font: 12px system-ui, sans-serif; cursor: pointer; }
</style>
</head>
<body>
<div id="line-numbers" aria-hidden="true"></div>
<div id="page-breaks" aria-hidden="true"></div>
<main id="rows" aria-label="Worksheet lines"></main>
<script>
(() => {
  const container = document.getElementById('rows');
  const gutter = document.getElementById('line-numbers');
  const pageBreaks = document.getElementById('page-breaks');
  let appliedStyles = '';
  let state = { rows: [], activeIndex: 0, editing: true, pending: false };
  let editor;
  const rendered = [];
  const containers = new Map();
  let drawing = false;
  let nextSession = 0;
  const send = (type, data = {}) => parent.postMessage({ type, ...data }, '*');

  // Worksheet sheets are appended after the frame's own rules so they can override them, one element per sheet.
  function applyStyles(sheets) {
    const key = JSON.stringify(sheets);
    if (key === appliedStyles) return;
    appliedStyles = key;
    document.head.querySelectorAll('style[data-worksheet]').forEach(style => style.remove());
    for (const sheet of sheets) {
      const style = document.createElement('style');
      style.dataset.worksheet = '';
      style.textContent = sheet;
      document.head.appendChild(style);
    }
  }

  const isHidden = row => row.evaluated && !row.rawText && (row.htmlDirective || !row.html.trim()) && !row.table && row.text.trim() !== '';
  const isBlank = row => !row.html.trim() && !row.table && !row.control && !row.text.trim();
  const isUnresolved = row => !row.evaluated && !row.html.trim() && !row.parts.length && !!row.text.trim();
  const lastLine = row => row.lineNumber + row.text.split('\\n').length - 1;
  const expandedGroups = new Set();
  const visibleParts = row => row.parts.filter(part => part.html.trim() || (typeof part.text === 'string' && part.text.trim()));
  let visibleByRow = [];
  let previousOutput = [];
  let nextOutput = [];

  function preparePlacements() {
    visibleByRow = state.rows.map(visibleParts);
    let before;
    let after;
    previousOutput = state.rows.map((row, index) => {
      const previous = before;
      const parts = visibleByRow[index];
      if (parts.length) {
        const part = parts.reduce((a, b) => a.order > b.order ? a : b);
        before = { index, part };
      }
      return previous;
    });
    nextOutput = new Array(state.rows.length);
    for (let index = state.rows.length - 1; index >= 0; index--) {
      nextOutput[index] = after;
      const parts = visibleByRow[index];
      if (parts.length) {
        const part = parts.reduce((a, b) => a.order < b.order ? a : b);
        after = { index, part };
      }
    }
  }

  function sourcePlacement(index, line = state.rows[index].lineNumber, withinRow = false) {
    let before = previousOutput[index];
    let after = nextOutput[index];
    if (withinRow) {
      for (const part of visibleByRow[index]) {
        if (part.lineNumber < line && (!before || before.index !== index || part.order > before.part.order))
          before = { index, part };
        if (part.lineNumber > line && (!after || after.index !== index || part.order < after.part.order))
          after = { index, part };
      }
    }
    let order = index;
    if (before && after && before.part.order < after.part.order)
      order = before.part.order + (after.part.order - before.part.order) *
        (line - before.part.lineNumber) / (after.part.lineNumber - before.part.lineNumber);
    else if (before) order = before.part.order + 0.5;
    else if (after) order = after.part.order - 0.5;
    const path = before && after && JSON.stringify(before.part.containers) === JSON.stringify(after.part.containers) &&
      /^(div|section|article|main|blockquote)$/i.test(before.part.containers.at(-1)?.name ?? '')
      ? before.part.containers : [];
    return { path, order };
  }

  function hiddenGroups() {
    const groups = state.rows.map(() => undefined);
    if (!state.collapseHidden) return groups;
    for (let start = 0; start < state.rows.length;) {
      if (!isHidden(state.rows[start])) { start++; continue; }
      let end = start;
      let next = start + 1;
      while (next < state.rows.length && isHidden(state.rows[next])) {
        end = next;
        next++;
      }
      const key = state.rows[start].id;
      const expanded = expandedGroups.has(key) || (state.editing && state.activeIndex >= start && state.activeIndex <= end);
      for (let i = start; i <= end; i++) groups[i] = { start, end, key, expanded };
      start = end + 1;
    }
    return groups;
  }

  function groupButton(key, first, last, expanded) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hidden-head';
    button.dataset.group = key;
    button.dataset.line = String(first);
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = \`\${expanded ? '\\u25be' : '\\u25b8'} Hidden: not printed in the final output \` +
      \`(line\${first === last ? \` \${first}\` : \`s \${first}\\u2013\${last}\`})\`;
    return button;
  }

  let numbersQueued = false;
  function drawPageBreaks(bodyTop) {
    const positions = new Set();
    const forced = value => /^(?:always|page|left|right|recto|verso)$/i.test(value.trim());
    const add = (element, before, after) => {
      if (!element.getClientRects().length) return;
      const rect = element.getBoundingClientRect();
      if (before) positions.add(Math.round(rect.top - bodyTop));
      if (after) positions.add(Math.round(rect.bottom - bodyTop));
    };
    const inspect = (element, style) => add(element,
      forced(style.getPropertyValue('break-before')) || forced(style.getPropertyValue('page-break-before')),
      forced(style.getPropertyValue('break-after')) || forced(style.getPropertyValue('page-break-after')));
    container.querySelectorAll('[style]').forEach(element => inspect(element, element.style));
    const rules = list => {
      for (const rule of list) {
        if (rule instanceof CSSStyleRule) {
          const before = forced(rule.style.getPropertyValue('break-before')) || forced(rule.style.getPropertyValue('page-break-before'));
          const after = forced(rule.style.getPropertyValue('break-after')) || forced(rule.style.getPropertyValue('page-break-after'));
          if (before || after) container.querySelectorAll(rule.selectorText).forEach(element => add(element, before, after));
        } else if (rule instanceof CSSGroupingRule) rules(rule.cssRules);
      }
    };
    document.head.querySelectorAll('style[data-worksheet]').forEach(style => {
      if (style.sheet) rules(style.sheet.cssRules);
    });
    const markers = document.createDocumentFragment();
    for (const position of positions) {
      const marker = document.createElement('span');
      marker.className = 'page-break-marker';
      marker.style.top = \`\${position}px\`;
      markers.appendChild(marker);
    }
    pageBreaks.replaceChildren(markers);
  }

  function updateNumbers() {
    if (numbersQueued) return;
    numbersQueued = true;
    requestAnimationFrame(() => {
      numbersQueued = false;
      const top = document.body.getBoundingClientRect().top;
      const numbers = document.createDocumentFragment();
      for (const entry of rendered) {
        const first = entry.nodes.find(node => node instanceof Element && container.contains(node));
        if (!first) continue;
        const anchors = [first];
        for (const node of anchors) {
          if (node.hidden) continue;
          const number = document.createElement('span');
          number.className = 'line-number';
          number.dataset.number = node.dataset.line;
          number.textContent = node.dataset.line;
          number.style.top = \`\${node.getBoundingClientRect().top - top}px\`;
          numbers.appendChild(number);
        }
      }
      gutter.replaceChildren(numbers);
      drawPageBreaks(top);
    });
  }
  new ResizeObserver(updateNumbers).observe(container);
  document.addEventListener('load', updateNumbers, true);

  function placeSelection() {
    const end = Math.min(state.caret || 0, editor.value.length);
    const start = Math.min(state.anchor ?? end, end);
    editor.setSelectionRange(start, end);
  }

  function reconcileRows() {
    const output = [];
    for (const [rowIndex, entry] of rendered.entries()) {
      entry.nodes.forEach((node, index) => {
        const path = entry.paths[index];
        if (state.readOnly && (!path || (node instanceof Element && node.matches('.empty, .source-line')))) return;
        if (path) {
          output.push({ node, path, order: entry.orders[index] });
          return;
        }
        const parts = visibleByRow[rowIndex];
        const inner = state.rows[rowIndex].hiddenLines?.length && node instanceof Element &&
          (node.classList.contains('hidden-line') || node.dataset.group?.endsWith(':inner'));
        let placement = sourcePlacement(rowIndex, inner ? Number(node.dataset.line) : undefined, inner);
        if (parts.length && !inner) {
          const before = node instanceof Element && (node.classList.contains('table-tools') || state.rows[rowIndex].htmlDirective);
          const part = parts.reduce((a, b) => before ? (a.order < b.order ? a : b) : (a.order > b.order ? a : b));
          const safe = !(node instanceof Element && node.classList.contains('source-line')) &&
            /^(div|section|article|main|blockquote)$/i.test(part.containers.at(-1)?.name ?? '');
          placement = { path: safe ? part.containers : [], order: part.order + (before ? -0.5 : 0.5) };
        }
        output.push({ node, ...placement });
      });
    }
    output.sort((a, b) => a.order - b.order);
    const desired = new Map([[container, []]]);
    const used = new Set();
    for (const { node, path } of output) {
      let parent = container;
      for (const descriptor of path) {
        const signature = JSON.stringify(descriptor);
        let cached = containers.get(descriptor.id);
        if (!cached || cached.signature !== signature) {
          const wrapper = document.createElementNS(descriptor.namespace, descriptor.name);
          for (const attribute of descriptor.attributes)
            wrapper.setAttributeNS(attribute.namespace, attribute.name, attribute.value);
          cached = { node: wrapper, signature };
          containers.set(descriptor.id, cached);
        }
        const wrapper = cached.node;
        if (!desired.has(wrapper)) {
          desired.get(parent).push(wrapper);
          desired.set(wrapper, []);
        }
        used.add(descriptor.id);
        parent = wrapper;
      }
      desired.get(parent).push(node);
    }
    for (const [parent, children] of desired) {
      for (let i = 0; i < children.length; i++) {
        if (parent.childNodes[i] !== children[i]) parent.insertBefore(children[i], parent.childNodes[i] || null);
      }
      while (parent.childNodes.length > children.length) parent.lastChild.remove();
    }
    for (const key of containers.keys()) {
      if (!used.has(key)) containers.delete(key);
    }
  }

  function appendPart(part, nodes, paths, orders) {
    if (typeof part.text === 'string') {
      nodes.push(document.createTextNode(part.text));
      paths.push(part.containers);
      orders.push(part.order);
      return;
    }
    const context = part.containers.at(-1);
    const parent = context ? document.createElementNS(context.namespace, context.name) : container;
    const range = document.createRange();
    range.selectNodeContents(parent);
    const fragment = range.createContextualFragment(part.html);
    for (const node of [...fragment.children]) {
      nodes.push(node);
      paths.push(part.containers);
      orders.push(part.order);
    }
  }

  function draw() {
    container.classList.toggle('pending', state.pending);
    while (rendered.length > state.rows.length) {
      const removed = rendered.pop();
      if (removed.nodes.some(node => node.contains(editor))) editor = undefined;
      removed.nodes.forEach(node => node.remove());
    }
    preparePlacements();
    const groups = hiddenGroups();
    const focused = document.activeElement === editor;
    const selection = focused ? [editor.selectionStart, editor.selectionEnd] : undefined;
    let focusEditor = false;
    state.rows.forEach((row, index) => {
      const entry = rendered[index];
      const hidden = isHidden(row);
      const group = groups[index];
      const innerKey = \`\${row.id}:inner\`;
      const innerExpanded = expandedGroups.has(innerKey);
      const blank = isBlank(row) || isUnresolved(row) || entry?.inlineBlank || entry?.inlineUnknown ? sourcePlacement(index) : undefined;
      const sig = JSON.stringify([row.lineNumber, hidden ? row.text : '', row.hiddenLines, group, state.collapseHidden, innerExpanded,
        row.parts.map(part => [part.order, part.containers]), row.evaluated, isBlank(row) || isUnresolved(row) ? blank : undefined]);
      const replace = (nodes, paths = nodes.map(() => undefined), orders = nodes.map(() => 0)) => {
        if (entry) entry.nodes.forEach(node => node.remove());
        const firstRow = nodes.find(node => node instanceof Element && !node.dataset.group);
        if (firstRow) {
          firstRow.tabIndex = 0;
          firstRow.setAttribute('aria-label', \`Line \${row.lineNumber}\`);
        }
        for (const node of nodes) {
          if (!(node instanceof Element)) continue;
          if (node.dataset.group) continue;
          node.dataset.row = row.id;
          node.dataset.line ||= String(row.lineNumber);
          if (row.table && row.html) node.dataset.table = '';
        }
        rendered[index] = { id: row.id, html: row.html, sig, editing: false, nodes, paths, orders };
        return rendered[index];
      };
      const active = state.editing && index === state.activeIndex;
      if (active) {
        if (!entry?.editing || !editor || !entry.nodes.some(node => node.contains(editor))) {
          const element = document.createElement('div');
          element.className = 'editing';
          editor = document.createElement('textarea');
          editor.dataset.session = String(++nextSession);
          editor.dataset.sequence = '0';
          editor.setAttribute('aria-label', row.control || row.table ? \`Edit block starting at line \${row.lineNumber}\` : \`Edit line \${row.lineNumber}\`);
          editor.value = row.text;
          if (row.control || row.table) editor.rows = Math.max(2, row.text.split('\\n').length);
          element.appendChild(editor);
          const nodes = [];
          if (group && index === group.start) nodes.push(groupButton(group.key, row.lineNumber, lastLine(state.rows[group.end]), true));
          nodes.push(element);
          const outputIndex = entry?.paths.findIndex(path => path);
          const inline = isBlank(row) || isUnresolved(row);
          const path = inline ? blank.path : outputIndex >= 0 ? entry.paths[outputIndex] : undefined;
          const order = inline ? blank.order : outputIndex >= 0 ? entry.orders[outputIndex] : 0;
          const current = replace(nodes, nodes.map(node => node === element ? path : undefined),
            nodes.map(node => node === element ? order : 0));
          current.editing = true;
          current.inlineBlank = isBlank(row);
          current.inlineUnknown = isUnresolved(row);
          focusEditor = true;
        } else {
          entry.id = row.id;
          if (entry.inlineBlank && isUnresolved(row)) entry.inlineUnknown = true;
          if (entry.inlineUnknown && row.evaluated && !isBlank(row)) {
            const editorIndex = entry.nodes.findIndex(node => node.contains(editor));
            const part = row.parts.find(item => typeof item.text !== 'string' && item.html.trim());
            entry.paths[editorIndex] = part?.containers;
            entry.orders[editorIndex] = part?.order ?? 0;
            entry.inlineBlank = false;
            entry.inlineUnknown = false;
            if (group && index === group.start) {
              entry.nodes.unshift(groupButton(group.key, row.lineNumber, lastLine(state.rows[group.end]), true));
              entry.paths.unshift(undefined);
              entry.orders.unshift(0);
            }
          } else if (entry.inlineBlank || entry.inlineUnknown) {
            const editorIndex = entry.nodes.findIndex(node => node.contains(editor));
            entry.paths[editorIndex] = blank.path;
            entry.orders[editorIndex] = blank.order;
          }
          for (const node of entry.nodes) {
            node.dataset.row = row.id;
            node.dataset.line = String(row.lineNumber);
          }
          if (editor.value !== row.text && !editor.isComposing) {
            editor.value = row.text;
            placeSelection();
          }
        }
      } else if (!entry || entry.editing || entry.id !== row.id || entry.html !== row.html || entry.sig !== sig) {
        if (entry?.nodes.some(node => node.contains(editor))) editor = undefined;
        if (hidden || group) {
          const line = document.createElement('div');
          line.className = hidden ? 'hidden-line' : 'empty';
          line.textContent = hidden ? row.text : '\\u00a0';
          line.hidden = !!group && !group.expanded;
          const nodes = [];
          if (group && index === group.start)
            nodes.push(groupButton(group.key, row.lineNumber, lastLine(state.rows[group.end]), group.expanded));
          if (row.control) {
            const label = document.createElement('div');
            label.className = 'control-empty';
            label.textContent = 'Edit control block';
            label.hidden = line.hidden;
            nodes.push(label);
          }
          nodes.push(line);
          const paths = nodes.map(node => node === line && isBlank(row) ? blank.path : undefined);
          const orders = nodes.map(node => node === line && isBlank(row) ? blank.order : 0);
          for (const part of row.parts) appendPart(part, nodes, paths, orders);
          replace(nodes, paths, orders);
          return;
        }
        let nodes = [];
        let paths = [];
        let orders = [];
        for (const part of row.parts) appendPart(part, nodes, paths, orders);
        if (row.table && nodes.length) {
          const tools = document.createElement('div');
          tools.className = 'table-tools';
          tools.textContent = '\\u270e Edit table code';
          nodes.unshift(tools);
          paths.unshift(undefined);
          orders.unshift(0);
        }
        if (!nodes.length) {
          const placeholder = document.createElement('div');
          placeholder.className = isUnresolved(row) || row.rawText ? 'source-line' : row.control ? 'control-empty' : 'empty';
          placeholder.textContent = isUnresolved(row) || row.rawText ? row.text : row.control ? 'Edit control block' : '\\u00a0';
          nodes = [placeholder];
          paths = [isBlank(row) || isUnresolved(row) ? blank.path : undefined];
          orders = [isBlank(row) || isUnresolved(row) ? blank.order : 0];
        } else if (!nodes.some(node => node instanceof Element)) {
          const line = document.createElement('div');
          line.className = 'source-line';
          line.textContent = row.text;
          nodes.push(line);
          paths.push(undefined);
          orders.push(0);
        }
        if (state.collapseHidden && row.hiddenLines?.length) {
          nodes.push(groupButton(innerKey, row.hiddenLines[0].number, row.hiddenLines.at(-1).number, innerExpanded));
          paths.push(undefined);
          orders.push(0);
        }
        for (const item of row.hiddenLines || []) {
          const line = document.createElement('div');
          line.className = 'hidden-line';
          line.dataset.line = String(item.number);
          line.textContent = item.text;
          line.hidden = state.collapseHidden && !innerExpanded;
          nodes.push(line);
          paths.push(undefined);
          orders.push(0);
        }
        replace(nodes, paths, orders);
      }
    });
    reconcileRows();
    if (focusEditor) {
      editor.focus();
      placeSelection();
    } else if (focused && editor && document.activeElement !== editor) {
      editor.focus();
      editor.setSelectionRange(selection[0], selection[1]);
    }
    updateNumbers();
  }

  let cellEdit;

  function finishCellEdit(save) {
    const edit = cellEdit;
    if (!edit) return;
    cellEdit = undefined;
    edit.cell.innerHTML = edit.original;
    if (save && edit.input.value !== edit.inner)
      send('cell', { line: edit.line, index: edit.index, text: edit.input.value });
  }

  function startCellEdit(target, rowElement) {
    const cell = target.closest('td, th');
    if (!cell || cell.querySelector('input')) return false;
    const row = state.rows.find(item => item.id === rowElement.dataset.row);
    const anchor = cell.closest('[data-source-line]');
    if (!row?.cells || !anchor) return false;
    const line = Number(anchor.getAttribute('data-source-line'));
    const index = anchor === cell ? 0 : [...anchor.querySelectorAll('td, th')].indexOf(cell);
    const inner = row.cells[line]?.[index];
    if (inner === undefined) return false;
    if (cellEdit) finishCellEdit(true);
    const input = document.createElement('input');
    input.value = inner;
    input.setAttribute('aria-label', \`Edit cell \${index + 1} of line \${line}\`);
    const original = cell.innerHTML;
    cell.replaceChildren(input);
    cellEdit = { cell, input, original, inner, line, index };
    input.focus();
    input.select();
    input.addEventListener('blur', () => finishCellEdit(true));
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        finishCellEdit(event.key === 'Enter');
      }
    });
    return true;
  }

  document.addEventListener('click', event => {
    const tocLink = event.target.closest('#toc a[href^="#"]');
    if (tocLink) {
      const target = document.getElementById(tocLink.getAttribute('href').slice(1));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ block: 'start', behavior: 'smooth' });
        return;
      }
    }
    const group = event.target.closest('.hidden-head');
    if (group) {
      if (expandedGroups.has(group.dataset.group)) expandedGroups.delete(group.dataset.group);
      else expandedGroups.add(group.dataset.group);
      drawing = true;
      draw();
      drawing = false;
      return;
    }
    if (state.readOnly) return;
    if (event.target.closest('.suggest')) return;
    const row = event.target.closest('[data-row]');
    if (!row || event.target === editor) return;
    if (row.dataset.table !== undefined && !row.classList.contains('table-tools') && !row.classList.contains('editing')) {
      startCellEdit(event.target, row);
      return;
    }
    send('activate', { id: row.dataset.row });
  });
  let completions = [];
  let suggest;
  let stops;
  let skipSuggest = false;

  function openSuggest() {
    if (suggest && !suggest.element.isConnected) suggest = undefined;
    return suggest;
  }

  function closeSuggest() {
    suggest?.element.remove();
    suggest = undefined;
  }

  function markSuggest() {
    [...suggest.element.children].forEach((option, index) => option.setAttribute('aria-selected', String(index === suggest.index)));
  }

  function acceptSuggest(index) {
    const { items, from } = suggest;
    const item = items[index];
    closeSuggest();
    insertTemplate(item.insert, from, editor.selectionStart);
  }

  // Tab stops are remembered as distances from the end of the text, so typing before them keeps them valid.
  function insertTemplate(insert, from, to) {
    let text = '';
    const marks = [];
    for (const ch of insert) {
      if (ch === '\\u00a7') marks.push(from + text.length);
      else text += ch;
    }
    editor.setRangeText(text, from, to, 'end');
    const first = marks.length ? marks[0] : from + text.length;
    editor.setSelectionRange(first, first);
    stops = { owner: editor, distances: marks.slice(1).map(mark => editor.value.length - mark) };
    skipSuggest = true;
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    skipSuggest = false;
    editor.focus();
  }

  function nextStop() {
    if (!stops || stops.owner !== editor || !stops.distances.length) return false;
    const position = editor.value.length - stops.distances.shift();
    if (position < 0) return false;
    editor.setSelectionRange(position, position);
    return true;
  }

  const defHeader = /^\\s*#def\\s+[^\\s=()]+(?:\\([^)]*\\))?\\s*$/i;
  const blockOpener = /^\\s*#(if|for|while|repeat)\\b/i;

  // Typing #if / #for / #while / #repeat / #def and pressing Enter writes the matching closing line.
  function expandBlock() {
    if (editor.selectionStart !== editor.selectionEnd) return false;
    const value = editor.value;
    const caret = editor.selectionStart;
    const lineStart = value.lastIndexOf('\\n', caret - 1) + 1;
    const lineEnd = value.indexOf('\\n', caret);
    if (caret !== (lineEnd < 0 ? value.length : lineEnd)) return false;
    const line = value.slice(lineStart, caret);
    const kind = blockOpener.exec(line)?.[1].toLowerCase() ?? (defHeader.test(line) ? 'def' : undefined);
    if (!kind) return false;
    let balance = 0;
    for (const text of value.split('\\n')) {
      if (blockOpener.test(text) || defHeader.test(text)) balance++;
      else if (/^\\s*#(?:end\\s+(?:if|def)|loop)\\b/i.test(text)) balance--;
    }
    if (balance <= 0) return false;
    const indent = /^\\s*/.exec(line)[0];
    const closer = kind === 'if' ? '#end if' : kind === 'def' ? '#end def' : '#loop';
    editor.setRangeText(\`\\n\${indent}\\t\\n\${indent}\${closer}\`, caret, caret, 'preserve');
    const body = caret + 1 + indent.length + 1;
    editor.setSelectionRange(body, body);
    skipSuggest = true;
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    skipSuggest = false;
    return true;
  }

  function updateSuggest() {
    closeSuggest();
    if (!editor || editor.selectionStart !== editor.selectionEnd) return;
    const caret = editor.selectionStart;
    const lineBefore = editor.value.slice(0, caret).split('\\n').pop();
    // An odd number of quotes means the caret is inside a text comment.
    if ((lineBefore.match(/['"]/g) || []).length % 2) return;
    const token = /[#$]?[\\p{L}_][\\p{L}\\p{N}_]*\\$?$/u.exec(lineBefore)?.[0];
    if (!token || (token.length < 2 && !token.startsWith('#'))) return;
    const needle = token.toLowerCase();
    // Typing "root" also offers $Root{...}; the $ prefix is only needed to narrow the list.
    const bareDollar = needle.length >= 3 && !/^[#$]/.test(needle);
    const current = state.rows[state.activeIndex]?.lineNumber ?? Infinity;
    const seen = new Set();
    const items = completions
      .filter(item => {
        const label = item.label.toLowerCase();
        return (label.startsWith(needle) || (bareDollar && label.startsWith('$') && label.startsWith(needle, 1))) &&
          item.insert !== token && !(item.line !== undefined && item.line >= current);
      })
      .sort((a, b) => Number(!!b.user) - Number(!!a.user) || a.label.length - b.label.length || a.label.localeCompare(b.label))
      .filter(item => !seen.has(item.insert) && seen.add(item.insert))
      .slice(0, 10);
    if (!items.length) return;
    const element = document.createElement('div');
    element.className = 'suggest';
    element.setAttribute('role', 'listbox');
    element.setAttribute('aria-label', 'Suggestions');
    items.forEach((item, index) => {
      const option = document.createElement('div');
      option.className = 'suggest-item';
      option.setAttribute('role', 'option');
      const name = document.createElement('b');
      name.textContent = item.display || item.insert.replaceAll('\\u00a7', '');
      const detail = document.createElement('small');
      detail.textContent = item.detail || '';
      option.append(name, detail);
      option.addEventListener('mousedown', event => {
        event.preventDefault();
        suggest.index = index;
        acceptSuggest(index);
      });
      element.appendChild(option);
    });
    editor.parentElement.appendChild(element);
    suggest = { element, items, index: 0, navigated: false, from: caret - token.length };
    markSuggest();
  }

  function sendCommand(name) {
    closeSuggest();
    editor.dataset.sequence = String(Number(editor.dataset.sequence) + 1);
    send('command', { name, id: editor.parentElement.dataset.row, session: editor.dataset.session,
      sequence: Number(editor.dataset.sequence), text: editor.value,
      start: editor.selectionStart, end: editor.selectionEnd });
  }

  document.addEventListener('keydown', event => {
    if (event.target.tagName === 'INPUT') return;
    if (event.target === editor && !editor.isComposing) {
      if (openSuggest()) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const step = event.key === 'ArrowDown' ? 1 : -1;
          suggest.index = (suggest.index + step + suggest.items.length) % suggest.items.length;
          suggest.navigated = true;
          markSuggest();
          return;
        }
        if (event.key === 'Tab' || (event.key === 'Enter' && suggest.navigated && !event.shiftKey)) {
          event.preventDefault();
          acceptSuggest(suggest.index);
          return;
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          closeSuggest();
          return;
        }
      }
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && (key === 'g' || key === 'b' || key === 'i')) {
        event.preventDefault();
        sendCommand({ g: 'greek', b: 'bold', i: 'italic' }[key]);
        return;
      }
      if (event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.altKey && nextStop()) {
        event.preventDefault();
        return;
      }
      if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        closeSuggest();
        if (!expandBlock()) send('move', { delta: 1, append: true });
        return;
      }
    }
    const row = event.target.closest('[data-row]');
    if (!row) return;
    if (event.target !== editor && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      send('activate', { id: row.dataset.row });
    } else if (event.target === editor && event.key === 'Escape') {
      event.preventDefault();
      send('commit');
    } else if (event.target === editor && editor.selectionStart === editor.selectionEnd &&
      ((event.key === 'ArrowUp' && editor.selectionStart === 0) ||
       (event.key === 'ArrowDown' && editor.selectionEnd === editor.value.length))) {
      event.preventDefault();
      send('move', { delta: event.key === 'ArrowUp' ? -1 : 1 });
    }
  });
  document.addEventListener('input', event => {
    if (event.target !== editor) return;
    editor.dataset.sequence = String(Number(editor.dataset.sequence) + 1);
    send('edit', { id: editor.parentElement.dataset.row, session: editor.dataset.session,
      sequence: Number(editor.dataset.sequence), text: editor.value,
      start: editor.selectionStart, end: editor.selectionEnd });
    if (!skipSuggest) updateSuggest();
  });
  document.addEventListener('keyup', event => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) closeSuggest();
  });
  document.addEventListener('focusout', event => {
    if (event.target === editor) closeSuggest();
    if (!drawing && event.target === editor) send('commit');
  });
  function reportSelection(event) {
    if (event.target !== editor || (event.type === 'keyup' && event.key === 'Enter')) return;
    send('selection', { id: editor.parentElement.dataset.row,
      start: editor.selectionStart, end: editor.selectionEnd });
  }
  document.addEventListener('select', reportSelection, true);
  document.addEventListener('keyup', reportSelection);
  document.addEventListener('click', reportSelection);
  document.addEventListener('compositionstart', event => { if (event.target === editor) editor.isComposing = true; });
  document.addEventListener('compositionend', event => { if (event.target === editor) editor.isComposing = false; });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      send('save', { as: event.shiftKey });
      return;
    }
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && /^[1-6]$/.test(event.key)) {
      event.preventDefault();
      send('heading', { level: Number(event.key) });
    }
  });
  window.addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'completions' && Array.isArray(event.data.items)) completions = event.data.items;
  });
  window.addEventListener('message', event => {
    const data = event.data;
    if (event.source !== parent || !data || data.type !== 'scrollTo' || typeof data.id !== 'string') return;
    let nodes = [...document.querySelectorAll('[data-row]')].filter(node => node.dataset.row === data.id);
    let headings = nodes.flatMap(node => [...(node.matches('h1,h2,h3,h4,h5') ? [node] : []), ...node.querySelectorAll('h1,h2,h3,h4,h5')]);
    let target = (Number.isInteger(data.nth) ? headings[data.nth] : undefined) ?? nodes[0];
    if (!target) return;
    const index = state.rows.findIndex(row => row.id === data.id);
    const group = hiddenGroups()[index];
    if (group && !group.expanded) {
      expandedGroups.add(group.key);
      drawing = true;
      draw();
      drawing = false;
      nodes = [...container.querySelectorAll('[data-row]')].filter(node => node.dataset.row === data.id);
      headings = nodes.flatMap(node => [...(node.matches('h1,h2,h3,h4,h5') ? [node] : []), ...node.querySelectorAll('h1,h2,h3,h4,h5')]);
      target = (Number.isInteger(data.nth) ? headings[data.nth] : undefined) ?? nodes[0];
      if (!target) return;
    }
    target.scrollIntoView({ block: 'start', behavior: 'smooth' });
    target.classList.add('flash');
    setTimeout(() => target.classList.remove('flash'), 1200);
  });
  window.addEventListener('message', event => {
    if (event.source !== parent || !event.data || event.data.type !== 'update') return;
    if (editor && Number(editor.dataset.sequence) > 0 &&
      (event.data.ackSession !== editor.dataset.session ||
       event.data.ackSequence < Number(editor.dataset.sequence))) return;
    const wasEditing = state.editing;
    state = event.data;
    applyStyles(state.css || []);
    drawing = true;
    draw();
    drawing = false;
    if (wasEditing && !state.editing && !state.readOnly)
      rendered[state.activeIndex]?.nodes.find(node => node instanceof HTMLElement)?.focus();
  });
  send('ready');
})();
<\/script>
</body>
</html>
`,cn=`﻿<!DOCTYPE html>
<html lang="en">
<head>
    <title>CalcpadCE</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=Edge">
    <!-- Mirrors previewCsp() in vscode-calcpad/src/previewFrame.ts-->
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' https:; style-src 'unsafe-inline' https:; img-src data: blob: https: http:; font-src data: https:; media-src data: blob: https:; connect-src blob: data: https: http://127.0.0.1:* http://localhost:*; worker-src blob: https:; frame-src data: blob: https: http:; object-src 'none'; base-uri 'none'; form-action 'none';">
    <style>
        body {
            font-size: 11pt;
            font-family: 'Segoe UI', 'Arial Nova', Helvetica, sans-serif;
            margin: 0;
        }

        @media screen {
            body {
                margin-left: 1.5em;
                max-width: 190mm;
            }
        }

        h1, h2, h3, h4, h5, h6, .errorHeader, .roundBox {
            font-family: 'Arial Nova', Helvetica, sans-serif;
            margin: 0.5em 0 0.5em 0;
            padding: 0;
            line-height: 150%;
        }
        h1 { font-size: 1.4em; }
        h2 { font-size: 1.32em; }
        h3 { font-size: 1.24em; }
        h4 { font-size: 1.16em; }
        h5 { font-size: 1.08em; }
        h6 { font-size: 1em; }

        p, li {
            margin: 0.3em 0 0.3em 0;
            padding: 0;
            line-height: 150%;
        }

        select, kbd { font-family: 'Segoe UI', sans-serif; }
        code, kbd { font-size: 9pt; }
        a:hover { background-color: #e9f6ff;}

        .eq, input[type="text"], table.matrix {
            font-family: 'DejaVu Serif Condensed', 'Century Schoolbook', 'Times New Roman', Times, serif;
            font-variant-numeric: lining-nums tabular-nums;
        }

            .eq var {
                color: #06d;
                padding-right: 1pt;
                padding-left: 1pt;
			    font-size: 11.5pt;
            }

            .eq i {
                color: #086;
			    font-style: normal;
			    font-size: 10pt;
            }

            .eq b {
                font-weight: 600;
            }

            .eq sub {
                font-family: 'Segoe UI', 'Gill Sans', 'Gill Sans MT', 'Trebuchet MS', sans-serif;
                font-size: 85%;
                vertical-align: -18%;
            }

            .eq sup {
                display: inline-block;
                margin-left: 1pt;
                margin-top: -3pt;
            }

            .eq small {
                font-family: 'Segoe UI', 'Gill Sans', 'Gill Sans MT', 'Trebuchet MS', sans-serif;
                font-size: 70%;
            }

                .eq small var {
                    font-family: 'DejaVu Serif Condensed', 'Century Schoolbook', 'Times New Roman', Times, serif;
                    font-size: 8.5pt;
                }

                .eq small i {
                    font-family: 'DejaVu Serif Condensed', 'Century Schoolbook', 'Times New Roman', Times, serif;
                    font-size: 6pt;
                }

        .eq u, input, select {
            background-color: LightYellow;
        }

            input[type="text"], select {
                font-size: 10pt;
                padding: 0.2em 0.4em;
                border: 0.5pt solid #CCC;
                border-radius: 0.35em;
                text-align: right;
                box-shadow: 0.06em 0.06em 0.5em #ddd;
                min-width: 3em;
            }

            input[type="text"]:focus {
                box-shadow: 0.1em 0.1em 1em #ccc;
                color: black;
            }

        td, th {
            padding: 2pt 4pt 2pt 4pt;
            vertical-align: top;
        }

        small {
            font-weight: normal;
        }

        table {
            border-collapse: collapse;
        }

            table.bordered {
                margin-top: 1em;
                margin-bottom: 0.5em;
            }

                table.bordered th {
                    background-color: #F0F0F0;
                    border: solid 1pt #AAAAAA;
                    padding: 4pt 8pt;
                    min-width: 2em;
                    text-align: center;
                }

                table.bordered td {
                    border: solid 1pt #CCCCCC;
                    padding: 4pt 8pt;
                    min-width: 2em;
                    height: 1.6em;
                }

                table.bordered td:empty::after {
                    content: "\\00a0";
                }

            table.centered td, .matrix .td {
                text-align: center;
            }

            table.data td {
                text-align: right;
            }

                table.data td:first-child {
                    text-align: left;
                    padding-left: 0;
                }

        .matrix {
            display: inline-table;
        }

            .matrix .tr {
                display: table-row;
            }

            .matrix .td {
                white-space: nowrap;
                padding: 0 2pt 0 2pt;
                min-width: 10pt;
                display: table-cell;
                font-size: 10pt;
            }

                .matrix .td:first-child,
                .matrix .td:last-child {
                    width: 0.75pt;
                    min-width: 0.75pt;
                    max-width: 0.75pt;
                    padding: 0 1pt 0 1pt;
                }

                .matrix .td:first-child {
                    border-left: solid 1pt black;
                }

                .matrix .td:last-child {
                    border-right: solid 1pt black;
                }

            .matrix .tr:first-child .td:first-child,
            .matrix .tr:first-child .td:last-child {
                border-top: solid 1pt black;
            }

            .matrix .tr:last-child .td:first-child,
            .matrix .tr:last-child .td:last-child {
                border-bottom: solid 1pt black;
            }

        .block {
            display: inline-block;
            vertical-align: middle;
            padding-left: 4pt;
            margin-left: -1pt;
            border-left: solid 1pt #80b0e8;
            background: linear-gradient(to right, rgba(0, 192, 255, 0.06), rgba(0, 192, 255, 0.03));
        }

            .block .block {
                background: linear-gradient(to right, rgba(0, 192, 255, 0.04), rgba(0, 192, 255, 0.02));
            }

        .dvcs:has(.block):not(.block *) {
            display: inline-block;
            border-left: solid 1pt #80b0e8;
            padding-left: 3pt;
            margin-left: 3pt;
        }

            .dvcs:has(.block):not(.block *)::before {
                content: " 🞀";
                font-size: 9pt;
                color: #90c4f0;
                margin-left: -4.5pt;
            }

        .dvcs:has(.block) > :first-child {
            display: none;
        }

        .arr {
            color: #90c4f0;
        }

        .r0, .r1, .r2, .r3,
        .o0, .o1, .o2, .o3,
        .b1, .b2, .b3,
        .c1, .c2, .c3, .c4,
        .c5, .c6, .c7, .c8 {
            display: inline-block;
        }

        .r0, .r1, .r2, .r3 {
            margin-top: -1.5pt;
            margin-right: 1.5pt;
            vertical-align: top;
            background-repeat: no-repeat;
            background-size: cover;
            background-position: right top;
        }

        .o0, .o1, .o2, .o3 {
            border-top: solid 0.75pt;
            line-height: 130%;
            vertical-align: middle;
            margin-top: 0.75pt;
            padding-top: 1.25pt;
            padding-left: 1pt;
            padding-right: 1pt;
        }

        .r {
            font-family: 'Times New Roman';
            font-size: 150%;
            display: inline-block;
            vertical-align: top;
            margin-left: -9pt;
            position: relative;
            top: 1pt;
        }

        .r0 {
            content: "";
            background-image: url("data: image/svg+xml;base64,PHN2ZyB4bWxuczpzdmc9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZlcnNpb249IjEuMSIgdmlld0JveD0iMCAwIDEwIDIwIiBoZWlnaHQ9IjE1cHQiIHdpZHRoPSIxMHB4Ij4NCiAgPHBvbHlsaW5lIHBvaW50cz0iMCwxMyAyLDEyIDUsMTkgOSwwIiBzdHlsZT0ic3Ryb2tlOmJsYWNrOyBzdHJva2Utd2lkdGg6MC42cHQ7IHN0cm9rZS1saW5lam9pbjpyb3VuZDsgc3Ryb2tlLWxpbmVjYXA6cm91bmQ7IGZpbGw6bm9uZSIgLz4NCiAgPGxpbmUgeDE9IjIuMiIgeTE9IjEyLjMiIHgyPSI0LjYiIHkyPSIxOC43IiBzdHlsZT0ic3Ryb2tlOmJsYWNrOyBzdHJva2Utd2lkdGg6MC44cHQ7IHN0cm9rZS1saW5lY2FwOnJvdW5kOyIgLz4NCjwvc3ZnPg==");
            width: 8pt;
            height: 16pt;
            margin-left: -8pt;
        }

        .r1 {
            content: "";
            background-image: url("data: image/svg+xml;base64,PHN2ZyB4bWxuczpzdmc9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZlcnNpb249IjEuMSIgdmlld0JveD0iMCAwIDE1IDQwIiBoZWlnaHQ9IjMwcHQiIHdpZHRoPSIxNXB4Ij4NCiAgPHBvbHlsaW5lIHBvaW50cz0iMSwyNiAzLDI0IDgsMzggMTQsMCIgc3R5bGU9InN0cm9rZTpibGFjazsgc3Ryb2tlLXdpZHRoOjAuNnB0OyBzdHJva2UtbGluZWpvaW46cm91bmQ7IHN0cm9rZS1saW5lY2FwOnJvdW5kOyBmaWxsOm5vbmUiIC8+DQogIDxsaW5lIHgxPSIzLjIiIHkxPSIyNC40IiB4Mj0iNy42IiB5Mj0iMzcuNiIgc3R5bGU9InN0cm9rZTpibGFjazsgc3Ryb2tlLXdpZHRoOjFwdDsgc3Ryb2tlLWxpbmVjYXA6cm91bmQ7IiAvPg0KPC9zdmc+");
            width: 12pt;
            height: 32pt;
            margin-left: -12pt;
        }

        .r2 {
            content: "";
            background-image: url("data: image/svg+xml;base64,PHN2ZyB4bWxuczpzdmc9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZlcnNpb249IjEuMSIgdmlld0JveD0iMCAwIDIwIDYwIiBoZWlnaHQ9IjQ1cHQiIHdpZHRoPSIyMHB4Ij4NCiAgPHBvbHlsaW5lIHBvaW50cz0iMiwzNyA1LDM0IDExLDU1IDE5LDAiIHN0eWxlPSJzdHJva2U6YmxhY2s7IHN0cm9rZS13aWR0aDowLjZwdDsgc3Ryb2tlLWxpbmVqb2luOnJvdW5kOyBzdHJva2UtbGluZWNhcDpyb3VuZDsgZmlsbDpub25lIiAvPg0KICA8bGluZSB4MT0iNS4xIiB5MT0iMzQuNiIgeDI9IjEwLjYiIHkyPSI1NC40IiBzdHlsZT0ic3Ryb2tlOmJsYWNrOyBzdHJva2Utd2lkdGg6MS4ycHQ7IHN0cm9rZS1saW5lY2FwOnJvdW5kOyIgLz4NCjwvc3ZnPg==");
            width: 16pt;
            height: 48pt;
            margin-left: -16pt;
        }

        .r3 {
            content: "";
            background-image: url("data: image/svg+xml;base64,PHN2ZyB4bWxuczpzdmc9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZlcnNpb249IjEuMSIgdmlld0JveD0iMCAwIDI1IDgwIiBoZWlnaHQ9IjYwcHQiIHdpZHRoPSIyNXB4Ij4NCiAgPHBvbHlsaW5lIHBvaW50cz0iMyw1MCA3LDQ2IDE1LDc0IDI0LDAiIHN0eWxlPSJzdHJva2U6YmxhY2s7IHN0cm9rZS13aWR0aDowLjZwdDsgc3Ryb2tlLWxpbmVqb2luOnJvdW5kOyBzdHJva2UtbGluZWNhcDpyb3VuZDsgZmlsbDpub25lIiAvPg0KICA8bGluZSB4MT0iNy4xIiB5MT0iNDYuOCIgeDI9IjE0LjUiIHkyPSI3My4yIiBzdHlsZT0ic3Ryb2tlOmJsYWNrOyBzdHJva2Utd2lkdGg6MS4ycHQ7IHN0cm9rZS1saW5lY2FwOnJvdW5kOyIgLz4NCjwvc3ZnPg==");
            width: 19pt;
            height: 62pt;
            margin-left: -19pt;
        }

        .nth {
            position: relative;
            bottom: 1pt;
        }

        .eq small.nth{
            font-size: 70%;
        }

        .dvr small {
            font-size: 65%;
        }

        sup.raised {
            vertical-align: top;
        }

        sup .r0, sup .r1, sup .r2, sup .r3 {
            zoom: 0.7;
            -moz-transform: scale(0.7);
            -webkit-transform: scale(0.7);
            transform: scale(0.7);
            transform-origin: top right;
            max-height: none;
        }

        sup .r0 {margin-left: -5pt;}
        sup .r1 {margin-left: -11pt;}
        sup .r2 {margin-left: -13pt;}
        sup .r3 {margin-left: -16pt;}

        .b1, .b2, .b3, .c1, .c2, .c3, .c4, .c5, .c6, .c7, .c8 {
            vertical-align: middle;
            font-weight: 100;
            font-stretch: ultra-condensed;
        }

        .b2, .b3, .c2, .c3, .c4, .c5, .c6, .c7, .c8 {
            font-family: "Jost* Hairline", sans-serif;
        }

        .b0, .b1, .c1 {
            font-family: "Jost* Thin", sans-serif;
        }

        .b0 {
            font-size: 120%;
            font-weight: 400;
            padding: 0 1pt 0 1pt;
        }

        .b1 {
            font-size: 240%;
            margin-top: -3pt;
        }

        .b2 {
            font-size: 370%;
            margin-top: -5pt;
            margin-left: -3pt;
            margin-right: -3pt;
        }

        .b3 {
            font-size: 520%;
            margin-top: -8pt;
            margin-left: -5pt;
            margin-right: -5pt;
        }

        .c1 {
            font-size: 240%;
            margin-top: -4pt;
        }

        .c2 {
            font-size: 360%;
            margin-top: -6pt;
            margin-left: -2.5pt;
            margin-right: -0.5pt;
        }

        .c3 {
            font-size: 480%;
            margin-top: -8pt;
            margin-left: -3pt;
            margin-right: -1pt;
        }

        .c4 {
            font-size: 600%;
            margin-top: -10pt;
            margin-left: -4pt;
            margin-right: -2pt;
            transform: scaleX(0.9);
        }

        .c5 {
            font-size: 710%;
            margin-top: -11.5pt;
            margin-left: -6pt;
            margin-right: -4pt;
            transform: scaleX(0.8);
        }

        .c6 {
            font-size: 820%;
            margin-top: -13pt;
            margin-left: -7pt;
            margin-right: -5pt;
            transform: scaleX(0.7);
        }

        .c7 {
            font-size: 930%;
            margin-top: -14.5pt;
            margin-left: -8pt;
            margin-right: -6pt;
            transform: scaleX(0.6);
        }

        .c8 {
            font-size: 1040%;
            margin-top: -16pt;
            margin-left: -9pt;
            margin-right: -7pt;
            transform: scaleX(0.5);
        }

        .dvc, .dvr, .dvs{
            display: inline-block;
            vertical-align: middle;
            white-space: nowrap;
        }

        .dvc {
            padding-left: 2pt;
            padding-right: 2pt;
            text-align: center;
            line-height: 110%;
        }

        .dvr {
            text-align: center;
            line-height: 110%;
            margin-bottom: 4pt;
        }

        .dvs {
            text-align: left;
            line-height: 110%;
        }

        .dvl {
            display: block;
            border-bottom: solid 1pt black;
            margin-top: 1pt;
            margin-bottom: 1pt;
        }

        .nary {
            color: #C080F0;
            font-size: 240%;
            font-family: 'DejaVu Serif Condensed', serif;
            font-weight: 200;
            line-height: 70%;
            display: block;
            margin: 0 1pt 2.5pt 1pt;
        }

        .dvc.down {
            position: relative;
            top: 0.5em;
        }

        .dvc.up {
            position: relative;
            bottom: 0.6em;
        }

        .cond {
            color: #E000D0;
        }

        .err {
            color: Crimson;
            background-color: #FEE;
        }

        .ok {
            color: Green;
            background-color: #F0FFF0;
        }

        .paused {
            color: #8A6D00;
            background-color: #FFF8D6;
        }

        .ref {
            float: right;
            margin-left: 18pt;
            color: Green;
            background-color: #F8FFF0;
            margin-top: 0;
            margin-bottom: 0;
        }

        .side {
            float: right;
            max-width: 50%;
        }

        img, .plot {
            max-width: 100%;
        }

        .indent {
            border-left: 0.75pt solid #dddddd;
            padding-left: 2em;
        }

        span.indent {
            display: inline-block;
        }

        .fold {
            height: 2.4em;
            overflow: hidden;
        }

        .unfold {
            height: auto;
            overflow: auto;
        }

            .fold > :first-child, .unfold > :first-child {
                cursor: pointer;
            }

                .fold > :first-child:hover, .unfold > :first-child:hover {
                    color: #0066bb;
                    text-decoration: underline;
                }

                .fold > :first-child::after {
                    content: " ... ▼";
                    font-size: 80%;
                }

                .unfold > :first-child::after {
                    content: " ▲";
                    font-size: 80%;
                }

        .vec {
            font-family: 'CalcpadCE Vector', 'Cambria Math', serif;
            color: #8af;
            font-style: normal;
            vertical-align: 0.17em;
        }

        @media screen {
            .no-screen {
                display: none;
            }
        }

        @media print {
            .side {
                zoom: 0.8;
                -moz-transform: scale(0.8);
                transform: scale(0.8);
            }

            .no-print {
                display: none;
            }
        }

        .value {
            position: relative;
            background-color: #f4fbff;
            border-radius: 3pt;
        }

            .value:after {
                content: "";
                position: absolute;
                left: 100%;
                top: -100%;
                transform: translateY(-50%);
                margin-left: 2pt;
                height: 16pt;
                line-height: 16pt;
                vertical-align: middle;
                width: fit-content;
                white-space: nowrap;
                min-width: 10pt;
                z-index: 1;
                padding: 0 6pt 0 6pt;
                border-radius: 6pt 6pt 6pt 0;
                background: #000;
                color: #fff;
                font-family: 'Segoe UI', sans-serif;
                font-style: normal;
                font-size: 10pt;
                text-align: center;
                display: none;
                opacity: 0;
                transition: opacity 2s;
                -webkit-user-select: none;
                -ms-user-select: none;
                -moz-user-select: none;
                user-select: none;
            }

            .value:hover:after {
                content: attr(data-value);
                display: block;
                opacity: 1;
            }

        .errorHeader {
            color: white;
            background-color: crimson;
            font-size: 10pt;
            position: fixed;
            top: 0;
            left: 0;
            margin-top: 0;
            width: 100vw;
            max-width: 100%;
            height: 1.8em;
            line-height: 1.2em;
            padding-left: 6pt;
            overflow-x: hidden;
        }

        body:has(.errorHeader) {
            padding-top: 2.2em;
        }

        body:has(.errorHeader) [id^="line-"],
        body:has(.errorHeader) [id^="err-"] {
            scroll-margin-top: 2.2em;
        }

        .roundBox {
            background-color: #fee;
            color: crimson;
            font-size: 9pt;
            font-weight: bold;
            text-decoration: none;
            text-align: center;
            cursor: pointer;
            display: inline-block;
            border-radius: 4pt;
            min-width: 1.1em;
            padding-left: 2pt;
            padding-right: 2pt;
            margin-top: 2pt;
        }

            .roundBox:hover {
                background-color: white;
            }

        .lineLink {
            background: none;
            color: #b0e0ff;
            font-family: Calibri, sans-serif;
            font-size: 10pt;
            font-weight: bold;
            text-decoration: none;
            text-align: left;
            display: inline-block;
            position: absolute;
            left: 0;
            width: 2em;
            height: 4em;
            z-index: 1;
        }

            .lineLink:hover {
                background: none;
                color: #09e;
            }

        .code {
            font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 10pt;
            background-color: #ffffff;
            border: 1pt solid #ddd;
            border-radius: 4pt;
            padding: 1em;
            margin: 1em 0;
            overflow-x: auto;
        }

        .line-text {
            margin: 0;
            padding: 0;
            line-height: 1.55em;
            white-space: pre-wrap;
        }

        .line-text.err-line {
            background-color: #FEE;
            cursor: help;
        }

        .line-num {
            color: #888;
            text-decoration: none;
            font-size: 9pt;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
        }

        .line-num:hover {
            color: #0066bb;
            background-color: transparent;
        }

        /* Syntax highlighting: generated from calcpad-web/src/editor/theme.ts.
           check-contrast.mjs asserts the two stay identical. */
        .code .comment {
            color: #008000;
        }

        .code .keyword {
            color: #CF00CF;
        }

        .code .operator {
            color: #947016;
        }

        .code .bracket {
            color: #E01281;
        }

        .code .const {
            color: #000000;
        }

        .code .lineContinuation {
            color: #947016;
        }

        .code .variable {
            color: #0000FF;
        }

        .code .localVariable {
            color: #4169E1;
            font-weight: bold;
        }

        .code .function {
            color: #000000;
            font-weight: bold;
        }

        .code .macro {
            color: #8B008B;
        }

        .code .macroParameter {
            color: #B01FB0;
            font-style: italic;
        }

        .code .units {
            color: #007FA8;
        }

        .code .setting {
            color: #0070C1;
        }

        .code .settingsJson {
            color: #0070C1;
        }

        .code .controlBlockKeyword {
            color: #CF00CF;
        }

        .code .endKeyword {
            color: #CF00CF;
        }

        .code .command {
            color: #CF00CF;
        }

        .code .include {
            color: #6A00D6;
        }

        .code .filePath {
            color: #6A00D6;
        }

        .code .dataExchangeKeyword {
            color: #CF00CF;
        }

        .code .htmlComment {
            color: #5F6B7A;
            font-style: italic;
        }

        .code .tag {
            color: #9932CC;
        }

        .code .htmlContent {
            color: #008000;
        }

        .code .javascript {
            color: #947016;
        }

        .code .css {
            color: #0000FF;
        }

        .code .svg {
            color: #008383;
        }

        .code .input {
            color: #EC0000;
        }

        .code .format {
            color: #61686F;
        }

        /* Dark theme styles. The theme class lands on <body>, but color-scheme
           only reaches the canvas, native controls and scrollbars from the root
           -- without it WebKitGTK paints them with its light defaults. The
           declaration is repeated on the body for engines without :has(). */
        html:has(> body.dark-theme) {
            color-scheme: dark;
        }

        .dark-theme {
            color-scheme: dark;
            accent-color: #4fc1ff;
            background-color: #1e1e1e;
            color: #d4d4d4;
        }

        .dark-theme .eq {
            color: #d4d4d4;
        }

        .dark-theme .eq var {
            color: #569cd6; /* Light blue for variables in dark mode */
        }

        .dark-theme .eq i {
            color: #4ec9b0; /* Teal for functions in dark mode */
        }

        .dark-theme .nary {
            color: #C991F2;
        }

        .dark-theme .dvl,
        .dark-theme .matrix .td,
        .dark-theme .matrix .tr:first-child .td,
        .dark-theme .matrix .tr:last-child .td {
            border-color: #d4d4d4;
        }

        /* Root SVGs stroke black; invert(0.83) maps it to #d4d4d4. */
        .dark-theme .r0, .dark-theme .r1,
        .dark-theme .r2, .dark-theme .r3 {
            filter: invert(0.83);
        }

        .dark-theme table.bordered th {
            background-color: #2d2d30;
            border-color: #5a5a5a;
        }

        .dark-theme table.bordered td {
            border-color: #3e3e42;
        }

        .dark-theme .indent {
            border-left-color: #3e3e42;
        }

        .dark-theme .fold > :first-child:hover,
        .dark-theme .unfold > :first-child:hover {
            color: #4fc1ff;
        }

        .dark-theme .value:after {
            background: #d4d4d4;
            color: #1e1e1e;
        }

        .dark-theme .plot text {
            fill: #d4d4d4;
        }

        .dark-theme .plot .Grid {
            stroke: rgba(255, 255, 255, 0.08);
        }

        .dark-theme .plot .Frame {
            stroke: rgba(255, 255, 255, 0.24);
        }

        .dark-theme .plot .Axis {
            stroke: #d4d4d4;
        }

        /* Raster plots have black axes and text baked in on a transparent background. */
        .dark-theme img.plot {
            background-color: #fff;
            border-radius: 3pt;
        }

        .dark-theme .cond {
            color: #c586c0; /* Light magenta for conditions */
        }

        .dark-theme .err {
            color: #f48771; /* Light red for errors */
            background-color: #3d2426; /* Dark red background */
        }

        .dark-theme .line-text.err-line {
            background-color: #3d2426;
        }

        .dark-theme .ok {
            color: #b5cea8; /* Light green for success */
            background-color: #2d3f2d; /* Dark green background */
        }

        .dark-theme .paused {
            color: #e8dca8;
            background-color: #3f3a26;
        }

        .dark-theme .ref {
            color: #b5cea8; /* Light green */
            background-color: #2d3f2d; /* Dark green background */
        }

        .dark-theme .value {
            background-color: #1e3a5f; /* Dark blue background */
        }

        .dark-theme .errorHeader {
            background-color: #8b1538; /* Dark red for error header */
        }

        .dark-theme .roundBox {
            background-color: #3d2426; /* Dark red background */
            color: #f48771; /* Light red text */
        }

        .dark-theme .roundBox:hover {
            background-color: #5d3437; /* Slightly lighter red on hover */
        }

        .dark-theme a {
            color: #4fc1ff; /* Light blue - the UA default is unreadable on dark */
        }

        .dark-theme a:hover {
            background-color: #264f78; /* Dark blue instead of the light #e9f6ff */
        }

        /* .lineLink / .line-num set their own colors at a specificity the
           .dark-theme link rules above would otherwise outrank. */
        .dark-theme .lineLink {
            color: #b0e0ff;
        }

        .dark-theme .lineLink:hover,
        .dark-theme .line-num:hover {
            background: none;
        }

        .dark-theme .eq u,
        .dark-theme input,
        .dark-theme select {
            background-color: #3f3a26; /* Dark analogue of LightYellow */
            color: #e8dca8;
        }

        .dark-theme input[type="text"],
        .dark-theme select {
            border-color: #5f5940;
            box-shadow: 0.06em 0.06em 0.5em rgba(0, 0, 0, 0.5);
        }

        .dark-theme input[type="text"]:focus {
            color: #fff8d6;
            box-shadow: 0.1em 0.1em 1em rgba(0, 0, 0, 0.7);
        }

        /* Dark theme code syntax highlighting */
        .dark-theme .code {
            background-color: #1e1e1e;
            border-color: #3e3e42;
        }

        .dark-theme .code .comment {
            color: #57A64A;
        }

        .dark-theme .code .keyword {
            color: #FF80FF;
        }

        .dark-theme .code .operator {
            color: #ECC860;
        }

        .dark-theme .code .bracket {
            color: #FF69B4;
        }

        .dark-theme .code .const {
            color: #D4D4D4;
        }

        .dark-theme .code .lineContinuation {
            color: #ECC860;
        }

        .dark-theme .code .variable {
            color: #6B9FFF;
        }

        .dark-theme .code .localVariable {
            color: #8BB4FF;
            font-weight: normal;
        }

        .dark-theme .code .function {
            color: #D4D4D4;
            font-weight: bold;
        }

        .dark-theme .code .macro {
            color: #D355D3;
        }

        .dark-theme .code .macroParameter {
            color: #E07BE0;
            font-style: italic;
        }

        .dark-theme .code .units {
            color: #00CED1;
        }

        .dark-theme .code .setting {
            color: #4FC1FF;
        }

        .dark-theme .code .settingsJson {
            color: #4FC1FF;
        }

        .dark-theme .code .controlBlockKeyword {
            color: #FF80FF;
        }

        .dark-theme .code .endKeyword {
            color: #FF80FF;
        }

        .dark-theme .code .command {
            color: #FF80FF;
        }

        .dark-theme .code .include {
            color: #A57ADB;
        }

        .dark-theme .code .filePath {
            color: #A57ADB;
        }

        .dark-theme .code .dataExchangeKeyword {
            color: #FF80FF;
        }

        .dark-theme .code .htmlComment {
            color: #A0A0A0;
            font-style: italic;
        }

        .dark-theme .code .tag {
            color: #CC66FF;
        }

        .dark-theme .code .htmlContent {
            color: #57A64A;
        }

        .dark-theme .code .javascript {
            color: #ECC860;
        }

        .dark-theme .code .css {
            color: #6B9FFF;
        }

        .dark-theme .code .svg {
            color: #00CED1;
        }

        .dark-theme .code .input {
            color: #FF5555;
        }

        .dark-theme .code .format {
            color: #A9A9A9;
        }

        .dark-theme .line-num {
            color: #858585; /* Darker gray for line numbers in dark mode */
        }

        .dark-theme .line-num:hover {
            color: #569cd6; /* Light blue on hover in dark mode */
        }

        @media screen {
            html { overflow-y: scroll; }
            body { min-height: 100vh; }
        }
        .code { overflow-y: auto; }
        ::-webkit-scrollbar { width: 12px; height: 12px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(121,121,121,0.4); border-radius: 6px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(100,100,100,0.7); }
        ::-webkit-scrollbar-thumb:active { background: rgba(85,85,85,0.9); }
        ::-webkit-scrollbar-corner { background: transparent; }
        .line { position: relative; }
        /* Brief flash when the preview is focused to the editor's cursor line. */
        .cpd-line-focus { background-color: rgba(120,170,255,0.28) !important; transition: background-color 0.3s ease !important; }
        mark.cpd-find { background: rgba(234,179,8,0.45); color: inherit; border-radius: 2px; }
        mark.cpd-find.cpd-find-current { background: rgba(249,115,22,0.95); color: #000; }
        .lineLink { left: -3em !important; top: 0 !important; bottom: 0 !important; width: 3em !important; height: auto !important; font-size: 16pt !important; padding-right: 4pt !important; box-sizing: border-box !important; display: flex !important; align-items: center !important; justify-content: flex-end !important; opacity: 0 !important; transition: opacity 0.15s !important; }
        .lineLink:hover { opacity: 1 !important; }
        @media (prefers-reduced-motion: reduce) {
            :root,
            :root *,
            :root *::before,
            :root *::after {
                transition: none !important;
            }
        }
    </style>
</head>
<body>
    {{CONTENT}}
</body>
</html>
`,ln=`.eq, table.matrix {
  font-family: 'Georgia Pro', 'Century Schoolbook', 'Times New Roman', Times, serif !important;
  font-variant-numeric: normal !important;
}
.eq var {
  color: #06d !important;
  font-size: 105% !important;
  font-family: inherit !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}
.eq i {
  color: #086 !important;
  font-style: normal !important;
  font-size: 90% !important;
  font-family: inherit !important;
}
.eq i.unit {
  color: #043 !important;
  font-size: 90% !important;
  vertical-align: -1pt !important;
}
.eq sub {
  font-family: Calibri, Candara, Corbel, sans-serif !important;
  font-size: 80% !important;
  vertical-align: -18% !important;
  margin-left: 1pt !important;
}
.eq sup {
  display: inline-block !important;
  margin-left: 1pt !important;
  margin-top: -3pt !important;
  font-size: 75% !important;
}
.eq sup.unit {
  font-family: Calibri, Candara, Corbel, sans-serif !important;
  font-size: 70% !important;
}
.eq b { font-weight: 600 !important; }
.eq small {
  font-family: Calibri, Candara, Corbel, sans-serif !important;
  font-size: 70% !important;
}
.eq small var, .eq small i {
  font-family: 'Georgia Pro', 'Century Schoolbook', 'Times New Roman', Times, serif !important;
}
.eq small var { font-size: 8.5pt !important; }
.eq small i { font-size: 6pt !important; }
`,un={set:(e,t)=>setTimeout(e,t),clear:e=>clearTimeout(e)};function dn(e,t,n){return Math.min(Math.max(e,t),n)}function fn(e,t){if(e.length===0)return;let n=dn(t,0,e[e.length-1].end);return e.find(e=>n>=e.start&&n<=e.end)??e[e.length-1]}var pn=class{worksheet;presentation;scheduler;debounceMs;evaluateOnCommit;timer;pendingEvaluation=!1;state={};constructor(e){if(this.worksheet=e.worksheet,this.presentation=e.presentation,this.scheduler=e.scheduler??un,this.debounceMs=e.debounceMs??200,this.evaluateOnCommit=e.evaluateOnCommit??!1,this.debounceMs<0)throw RangeError(`debounceMs must be non-negative.`)}snapshot(){return this.state}activate(e,t){let n=this.worksheet.snapshot().lines.find(t=>t.id===e);if(n===void 0)return;let r=dn(t??n.start,n.start,n.end),i={start:r,end:r};this.presentation.activateLine(e),this.presentation.setSelection(i),this.state={editingLineId:e,selection:i}}applyEditorSource(e,t){let n=this.normalizeSelection(e,t);this.worksheet.replaceSource(e,{evaluate:!1});let r=fn(this.worksheet.snapshot().lines,n.end);this.presentation.activateLine(r?.id),this.presentation.setSelection(n),this.state={editingLineId:r?.id,selection:n},this.pendingEvaluation=!0,this.evaluateOnCommit||this.scheduleEvaluation()}commit(){this.flushEvaluation();let e=this.state.editingLineId;return this.state={selection:this.state.selection},e}cancel(){return this.commit()}moveBy(e){let t=this.worksheet.snapshot().lines,n=t[t.findIndex(e=>e.id===this.state.editingLineId)+e];if(n!==void 0)return this.flushEvaluation(),this.activate(n.id,e<0?n.end:n.start),n.id}dispose(){this.timer!==void 0&&this.scheduler.clear(this.timer),this.timer=void 0}scheduleEvaluation(){this.timer!==void 0&&this.scheduler.clear(this.timer),this.timer=this.scheduler.set(()=>{this.timer=void 0,this.pendingEvaluation=!1,this.worksheet.evaluate()},this.debounceMs)}flushEvaluation(){this.timer!==void 0&&this.scheduler.clear(this.timer),this.timer=void 0,this.pendingEvaluation&&(this.pendingEvaluation=!1,this.worksheet.evaluate())}normalizeSelection(e,t){if(!Number.isInteger(t.start)||!Number.isInteger(t.end))throw RangeError(`Selection offsets must be integers.`);let n=dn(t.start,0,e.length);return{start:n,end:dn(t.end,n,e.length)}}};function mn(e){let t=[],n=[],r=0,i;return e.forEach((e,a)=>{let o=/^\s*#([a-z]+)(?:\s+([a-z]+))?\b/i.exec(e.text);if(!o)return;let s=o[1].toLowerCase(),c=o[2]?.toLowerCase();if(i){s===`end`&&c===i&&(i=void 0);return}if(s===`html`||s===`markdown`){i=s;return}let l=s===`if`?`if`:s===`for`||s===`while`||s===`repeat`?`loop`:void 0;if(l)n.length===0&&(r=a),n.push(l);else{let e=s===`end`&&c===`if`?`if`:s===`loop`?`loop`:void 0;e&&n[n.length-1]===e&&(n.pop(),n.length===0&&t.push({start:r,end:a}))}}),n.length&&t.push({start:r,end:e.length-1}),t}var hn=/(<t[dh]\b[^>]*>)([\s\S]*?)(?=<\/t[dh]\s*>)/gi;function gn(e){let t=[],n=-1,r=0;return e.forEach((e,i)=>{if(n<0&&!/^\s*'\s*<table\b/i.test(e.text))return;let a=e.text.replace(/^\s*'/,``);r+=(a.match(/<table\b/gi)??[]).length-(a.match(/<\/table\s*>/gi)??[]).length,n<0&&(n=i),r<=0&&(r===0&&t.push({start:n,end:i}),n=-1,r=0)}),t}function _n(e){let t=[...e.matchAll(hn)].map(e=>({start:e.index+e[1].length,end:e.index+e[1].length+e[2].length})),n=(e.match(/<t[dh]\b/gi)??[]).length;return t.length>0&&t.length===n?t:void 0}var vn=`abgdezhqviklmnxoprstufcywjABGDEZHQVIKLMNXOPRSTUFCYWJ`,yn=`αβγδεζηθϑικλμνξοπρστυφχψωøΑΒΓΔΕΖΗΘ∡ΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩØ`,bn=new Map([...vn].map((e,t)=>[e,yn[t]])),$=new Map([...vn].map((e,t)=>[yn[t],e]));function xn(e){let t=e.start===e.end?e.start-1:e.start;if(t<0)return;let n=e.text.slice(t,e.end),r=[...n].map(e=>bn.get(e)??$.get(e)??e).join(``);if(r!==n)return{text:e.text.slice(0,t)+r+e.text.slice(e.end),start:e.start,end:e.end}}function Sn(e,t){let n=`<${t}>`,r=`</${t}>`,i=e.text.slice(e.start,e.end),a=e.text.slice(0,e.start),o=e.text.slice(e.end);if(a.endsWith(n)&&o.startsWith(r))return{text:a.slice(0,-n.length)+i+o.slice(r.length),start:e.start-n.length,end:e.end-n.length};if(i.startsWith(n)&&i.endsWith(r)&&i.length>=n.length+r.length){let t=i.slice(n.length,-r.length);return{text:a+t+o,start:e.start,end:e.start+t.length}}return{text:a+n+i+r+o,start:e.start+n.length,end:e.end+n.length}}function Cn(e,t){if(e===`greek`)return xn(t);if(e===`bold`)return Sn(t,`strong`);if(e===`italic`)return Sn(t,`em`)}function wn(e){return Number.isInteger(e.start)&&Number.isInteger(e.end)&&e.start>=0&&e.end>=e.start}function Tn(e,t){return wn(t)?t.start===t.end?e.filter(e=>t.start>=e.start&&t.start<=e.end).slice(0,1):e.filter(e=>t.start<e.end&&t.end>e.start):[]}var En=`calcpad.wysiwyg.display-mode`;function Dn(e){return e===`focused-rendered`||e==="default"||e===`source-all`||e===`report`}function On(e){return Number.isInteger(e.start)&&Number.isInteger(e.end)&&e.start>=0&&e.end>=e.start}var kn=class{storage;storageKey;state;constructor(e={}){this.storage=e.storage,this.storageKey=e.storageKey??En;let t=this.storage?.getItem(this.storageKey)??null;this.state={mode:Dn(t)?t:e.initialMode??`default`}}snapshot(){return this.state}setMode(e){e!==this.state.mode&&(this.state={...this.state,mode:e},this.storage?.setItem(this.storageKey,e))}setShowCodeEverywhere(e){this.setMode(e?`source-all`:`focused-rendered`)}activateLine(e){this.state={...this.state,activeLineId:e}}setSelection(e){if(e!==void 0&&!On(e))throw RangeError(`Selection offsets must be non-negative integers with end >= start.`);this.state={...this.state,selection:e}}reconcileLines(e){e.length===0||this.state.activeLineId===void 0||e.some(e=>e.id===this.state.activeLineId)||(this.state={...this.state,activeLineId:e[0].id})}viewport(e){return this.reconcileLines(e.lines),this.state.mode===`source-all`?{kind:`source-all`,source:e.source,activeLineId:this.state.activeLineId,selection:this.state.selection}:{kind:`focused-rendered`,rows:An(e),activeLineId:this.state.activeLineId,selection:this.state.selection}}};function An(e){let t=new Map,n=new Map;for(let r of e.result?.blocks??[]){let i=e.lines.find(e=>e.id===r.lineId);if(i===void 0||t.has(r.lineId))continue;let a=r.sourceSpan??{start:i.start,end:i.end},o=Tn(e.lines,a);if(!(o.length===0||o[0].id!==i.id)){t.set(r.lineId,r);for(let e of o.slice(1))n.set(e.id,i.id)}}let r=new Map;for(let t of e.result?.diagnostics??[]){if(t.lineId===void 0)continue;let e=r.get(t.lineId)??[];e.push(t),r.set(t.lineId,e)}return e.lines.map(i=>{let a=t.get(i.id),o=r.get(i.id)??[],s=e.evaluating||a?.status===`pending`?`pending`:a?.status===`error`||o.some(e=>e.severity===`error`)?`error`:a===void 0?`empty`:`rendered`;return{line:i,block:a,continuationOf:n.get(i.id),diagnostics:o,state:s}})}function jn(e){return e.replace(/\r\n|\r/g,`
`)}function Mn(e,t){return jn(e.slice(0,t)).length}function Nn(e,t){let n=0;for(let r=0;r<t&&n<e.length;r++)e[n]===`\r`&&e[n+1]===`
`&&n++,n++;return n}function Pn(e,t){let n=t.match(/\r\n|\r|\n/)?.[0]??`
`;return jn(e).replace(/\n/g,n)}function Fn(e,t,n){let r=jn(e),i=0;for(;i<r.length&&i<t.length&&r[i]===t[i];)i++;let a=r.length,o=t.length;for(;a>i&&o>i&&r[a-1]===t[o-1];)a--,o--;let s=e.slice(0,Nn(e,i))+Pn(t.slice(i,o),e)+e.slice(Nn(e,a));return{source:s,selection:{start:Nn(s,n.start),end:Nn(s,n.end)}}}var In={1:`cp-const`,2:`cp-operator`,3:`cp-bracket`,4:`cp-line-continuation`,5:`cp-variable`,6:`cp-local-variable`,7:`cp-function`,8:`cp-macro`,9:`cp-macro-parameter`,10:`cp-units`,11:`cp-setting`,12:`cp-keyword`,13:`cp-control-block`,14:`cp-end-keyword`,15:`cp-command`,16:`cp-include`,17:`cp-file-path`,18:`cp-data-keyword`,19:`cp-comment`,20:`cp-html-comment`,21:`cp-tag`,22:`cp-html-content`,23:`cp-javascript`,24:`cp-css`,25:`cp-svg`,26:`cp-input`,27:`cp-format`,28:`cp-settings-json`};function Ln(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function Rn(e,t){let n=jn(e).split(`
`),r=new Map;for(let e of t){if(!Number.isInteger(e.line)||e.line<0||e.line>=n.length||!Number.isInteger(e.column)||e.column<0||e.length<=0)continue;let t=r.get(e.line)??[];t.push(e),r.set(e.line,t)}return n.map((e,t)=>{let n=(r.get(t)??[]).sort((e,t)=>e.column-t.column),i=0,a=``;for(let t of n){if(t.column<i||t.column>=e.length)continue;let n=t.column,r=Math.min(e.length,n+t.length);if(r<=n)continue;a+=Ln(e.slice(i,n));let o=In[t.typeId],s=Ln(e.slice(n,r)),c=t.typeId===19&&e.trimStart().startsWith(`"`)?` cp-heading`:``;a+=o?`<span class="${o}${c}">${s}</span>`:s,i=r}return a+=Ln(e.slice(i)),a}).join(`
`)+`
`}function zn(e,t){return t.documentVersion===e}function Bn(e){let t=[],n=0,r=0;for(let i=0;i<=e.length;i+=1){let a=i===e.length,o=!a&&e[i]===`
`;if(!a&&!o)continue;let s=i>n&&e[i-1]===`\r`?i-1:i;t.push({ordinal:r,text:e.slice(n,s),start:n,end:s}),r+=1,n=i+1}return t}var Vn=0;function Hn(){return Vn+=1,`line-${Vn}`}function Un(e){let t=new Map;for(let n of e)t.set(n.text,(t.get(n.text)??0)+1);return t}function Wn(e,t,n=Hn){let r=Bn(t),i=Un(e),a=Un(r),o=new Map;for(let t of e)i.get(t.text)===1&&a.get(t.text)===1&&o.set(t.text,t);let s=new Set;return r.map(t=>{let r=o.get(t.text),i=e[t.ordinal],a=(r??(i?.text===t.text&&!s.has(i.id)?i:void 0))?.id??n();return s.add(a),{...t,id:a}})}var Gn=class{client;listeners=new Set;abortController;state;constructor(e,t,n){this.client=t,this.state={source:e,lines:Wn([],e,n),documentVersion:0,evaluating:!1},this.makeLineId=n}makeLineId;snapshot(){return this.state}subscribe(e){return this.listeners.add(e),e(this.state),()=>this.listeners.delete(e)}replaceSource(e,t={}){if(e===this.state.source)return;this.abortController?.abort();let n=Wn(this.state.lines,e,this.makeLineId);this.state={source:e,lines:n,documentVersion:this.state.documentVersion+1,evaluating:!0},this.emit(),t.evaluate!==!1&&this.evaluateCurrent()}evaluate(){this.abortController?.abort(),this.state={...this.state,evaluating:!0,result:void 0},this.emit(),this.evaluateCurrent()}dispose(){this.abortController?.abort(),this.listeners.clear()}evaluateCurrent(){let e=new AbortController;this.abortController=e;let{source:t,documentVersion:n}=this.state;this.client.evaluate(t,n,e.signal).then(t=>this.accept(t,e)).catch(t=>{e.signal.aborted||this.fail(t,e)})}accept(e,t){t!==this.abortController||t.signal.aborted||zn(this.state.documentVersion,e)&&(this.state={...this.state,result:e,evaluating:!1},this.emit())}fail(e,t){t!==this.abortController||t.signal.aborted||(this.state={...this.state,evaluating:!1},this.emit())}emit(){for(let e of this.listeners)e(this.state)}},Kn={class:`app`},qn={class:`toolbar`,role:`toolbar`,"aria-label":`File`},Jn=[`disabled`],Yn=[`disabled`],Xn={class:`toolbar`,role:`toolbar`,"aria-label":`Insert`},Zn={class:`popover-anchor`},Qn=[`aria-expanded`],$n={class:`toolbar`,role:`toolbar`,"aria-label":`Headings`},er=[`title`,`aria-label`,`onClick`],tr=[`value`],nr={key:0},rr={title:`Insert a contents page (headings to level 3) with estimated page numbers`},ir={key:1},ar={class:`filename`},or={key:0,title:`Unsaved changes`},sr={class:`toolbar`,role:`toolbar`,"aria-label":`View and help`},cr=[`aria-pressed`],lr=[`aria-pressed`],ur={class:`popover-anchor`},dr=[`aria-expanded`],fr={scope:`row`},pr={key:0,class:`error`,role:`alert`},mr={key:1,class:`error`,role:`alert`},hr={key:2,class:`status`,role:`status`},gr={key:3,class:`status`,role:`status`},_r={key:4,class:`error`,role:`alert`},vr={class:`body`},yr={key:0,class:`side`,"aria-label":`Document pane`},br={class:`pane-head`},xr={"aria-label":`Document outline`},Sr={key:0,class:`empty`},Cr={key:1},wr=[`title`,`onClick`],Tr={"aria-label":`Variables`},Er={key:0,class:`empty`},Dr={key:1},Or=[`disabled`,`title`,`onClick`],kr={key:0},Ar={class:`source-editor-stack`},jr=[`innerHTML`],Mr=[`wrap`,`value`],Nr=[`srcdoc`],Pr=[`sandbox`,`srcdoc`],Fr={key:3,class:`report-placeholder`},Ir={key:4,class:`side right`,"aria-label":`Files pane`},Lr={class:`pane-head`},Rr=`calcpad.wysiwyg.equation-style`,zr=`calcpad.wysiwyg.auto-contents`,Br=`calcpad.wysiwyg.panes`,Vr=`https://imartincei.github.io/CalcpadCE/`;m(C(y({__name:`WysiwygApp`,setup(m){let y=e(),C=e(),se=e(),T=e(),ce=e(),le=e(0),ue=e([]),de=e(``),fe=e(``),E=e(``),pe=e(``),me=e(!1),D=e(`Untitled.cpd`),O=new kn,k=e(O.snapshot().mode),A=e(localStorage.getItem(Rr)===`classic`?`classic`:`worksheet`),j=e(localStorage.getItem(zr)===`true`),M=u(()=>k.value===`source-all`),N=e(!0),P=e(``),he=e(!1),F=e(!1),ge=0,_e,ve,I=e(!1),ye=e([]),be=e([]),xe=[],Se=[],Ce=-1,we,L=!0,Te=!1,Ee=!1,R,De,Oe=ie(`wysiwyg`),z=e(Oe?.filePath??void 0),ke=[],Ae=[],je=new Map,Me,B,Ne=/<style>([\s\S]*?)<\/style>/i.exec(cn)?.[1];if(!Ne)throw Error(`Calcpad preview styles are missing.`);let V=sn.replace(`/* CALCPAD_RENDER_CSS */`,Ne);Dt.addHook(`uponSanitizeAttribute`,(e,t)=>{let n=t.attrName.toLowerCase();n===`src`&&!/^data:image\/(?:png|jpeg|gif|webp|svg\+xml)(?:;|,)/i.test(t.attrValue)&&(t.keepAttr=!1),(n===`href`||n===`xlink:href`)&&!/^#[\w:.-]+$/.test(t.attrValue)&&(t.keepAttr=!1)});function Pe(e){let t;return e.replace(/<!--[\s\S]*?(?:-->|--!>)|<(?:[^>"']|"[^"]*"|'[^']*')*>/g,e=>{let n=[...e.matchAll(/\bdata-source-line\s*=\s*"(\d+)"/gi)];return n.length&&(t=n[n.length-1][1]),/^<svg\b/i.test(e)&&n.length===0&&t?e.replace(/^<svg\b/i,`$& data-source-line="${t}"`):e})}B=new Gn(Oe?.source??`'Open a .cpd file to begin.`,{async evaluate(e,t,n){let r=B.snapshot().lines;if(!e.trim())return Me={version:t,css:[]},E.value=``,{documentVersion:t,blocks:[],diagnostics:[]};try{let i=window.location.origin,a=await fetch(`${i}/api/calcpad/convert`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({content:e,sourceFilePath:z.value,includeLineAnchors:!0,inlineLocalImages:!0}),signal:n});if(!a.ok)throw Error(await a.text()||`Calcpad server returned ${a.status}.`);let o=await a.text(),s=rn(o),c=Dt.sanitize(Pe(o),{WHOLE_DOCUMENT:!0,USE_PROFILES:{html:!0,svg:!0,svgFilters:!0},ADD_TAGS:[`a1`,`a2`,`a3`,`a4`],FORBID_TAGS:[`script`,`link`,`iframe`,`form`,`button`,`object`,`embed`,`foreignObject`],FORBID_ATTR:[`srcset`,`action`,`formaction`]}),l=new DOMParser().parseFromString(c,`text/html`);X(l),an(l,s??(j.value?en:void 0)),j.value&&await on(l);let u=[],d=new Map(gn(r).map(e=>[e.start+1,e.end+1])),f=[...l.body.querySelectorAll(`style`)].map(e=>e.textContent??``),p=r[0]?.id,m=new WeakMap;function ee(e){let t=m.get(e);return t||(t={id:String(te++),name:e.localName,namespace:e.namespaceURI??`http://www.w3.org/1999/xhtml`,attributes:[...e.attributes].map(e=>({name:e.name,namespace:e.namespaceURI,value:e.value}))},m.set(e,t)),t}let te=0;function h(e,t){for(let n of e.childNodes)if(n instanceof Element)g(n,t);else if(n.nodeType===Node.TEXT_NODE&&p&&n.nodeValue){let e=l.createElement(`span`);e.textContent=n.nodeValue,u.push({lineId:p,html:e.innerHTML,text:n.nodeValue,containers:t,status:`ok`})}}function g(e,t=[]){if(e.tagName.toLowerCase()!==`style`)if(e.hasAttribute(`data-source-line`)){let n=Number(e.getAttribute(`data-source-line`)),i=Number.isInteger(n)?r[n-1]:void 0;if(!i)return;let a=d.get(n)??n;if(e.matches(`select`)||e.matches(`p`)&&e.querySelector(`select, input`)){let a=[...e.querySelectorAll(`[data-source-line]`)].map(e=>Number(e.getAttribute(`data-source-line`)));if(a.every(e=>Number.isInteger(e)&&e>=n&&e<=r.length)){let o=Math.max(n,...a),s=[],c=/<(\/?)(p|select)\b[^>]*>/gi;for(let e of r.slice(n-1,o).map(e=>e.text).join(`
`).matchAll(c)){let t=e[2].toLowerCase();e[1]?s.at(-1)===t&&s.pop():s.push(t)}for(;o<r.length&&/^\s*'\s*(?:<\/(?:p|select)\s*>\s*)+$/i.test(r[o].text);){let e=[...s];for(let t of r[o].text.matchAll(c)){if(e.at(-1)!==t[2].toLowerCase())break;e.pop()}let t=[...r[o].text.matchAll(c)].length;if(s.length-e.length!==t)break;s.splice(0,s.length,...e),o++}p=i.id,u.push({lineId:p,html:e.outerHTML,containers:t,status:`ok`,sourceSpan:{start:i.start,end:r[o-1].end}});return}}if([...e.querySelectorAll(`[data-source-line]`)].some(e=>{let t=Number(e.getAttribute(`data-source-line`));return t<n||t>a})){p=i.id,h(e,[...t,ee(e)]);return}p=i.id,u.push({lineId:p,html:e.outerHTML,containers:t,status:e.classList.contains(`err`)?`error`:`ok`})}else if(e.querySelector(`[data-source-line]`)){let n=[...e.querySelectorAll(`[data-source-line]`)],i=Number(n[0].getAttribute(`data-source-line`)),a=Number.isInteger(i)?r[i-1]:void 0;a&&n.every(e=>Number(e.getAttribute(`data-source-line`))===i)?(p=a.id,u.push({lineId:p,html:e.outerHTML,containers:t,status:e.querySelector(`.err`)?`error`:`ok`})):h(e,[...t,ee(e)])}else p&&(e.textContent?.trim()||e.matches(`svg, img, table, hr, br`)||e.querySelector(`svg, img, table, hr`))&&u.push({lineId:p,html:e.outerHTML,containers:t,status:`ok`})}h(l.body,[]);let _=a.headers.get(`X-Calcpad-Errors`);if(_){let e=JSON.parse(decodeURIComponent(_));for(let t of e){if(t.severity!==`Error`)continue;let e=r[t.sourceLine-1];if(!e||u.some(t=>t.lineId===e.id&&t.status===`error`))continue;let n=l.createElement(`p`);n.className=`err`,n.textContent=t.message,u.push({lineId:e.id,html:n.outerHTML,status:`error`})}}return!n.aborted&&B.snapshot().documentVersion===t&&(Me={version:t,css:f},E.value=``),{documentVersion:t,blocks:u,diagnostics:[]}}catch(e){throw!n.aborted&&B.snapshot().documentVersion===t&&(E.value=`Unable to calculate: ${e instanceof Error?e.message:String(e)}`),e}}});let H=new pn({worksheet:B,presentation:O,evaluateOnCommit:!0}),U=ee(B.snapshot());Oe&&(D.value=Oe.title);let W=e(Oe?.dirty?void 0:U.value.source),G=u(()=>U.value.source!==W.value);H.activate(U.value.lines[0].id);function Fe(){let e=U.value,t=e.result?.blocks??ke,n=mn(e.lines),r=new Set;for(let i of t){if(!i.sourceSpan)continue;let t=e.lines.findIndex(e=>e.id===i.lineId),a=e.lines.findIndex(e=>e.end===i.sourceSpan.end);t<0||a<=t||n.some(e=>e.start<=a&&e.end>=t)||(n.push({start:t,end:a}),r.add(t))}let i=new Set;for(let t of gn(e.lines))n.some(e=>e.start<=t.end&&e.end>=t.start)||(n.push(t),i.add(t.start));if(n.sort((e,t)=>e.start-t.start),R){let t=e.lines.findIndex(e=>e.start===R.start),r=e.lines.findIndex(e=>e.end===R.end);if(t>=0&&r>=t){for(let e=n.length-1;e>=0;e--)n[e].start<=r&&n[e].end>=t&&n.splice(e,1);n.push({start:t,end:r})}}let a=new Map(n.map(e=>[e.start,e.end])),o=[],s=!1,c=e.lines.map(e=>{let t=/^\s*#(?:html|end\s+html)\b/i.test(e.text);/^\s*#end\s+html\b/i.test(e.text)&&(s=!1);let n=s&&!!e.text.trim()&&!/^\s*</.test(e.text);return/^\s*#html\b/i.test(e.text)&&(s=!0),{text:n,directive:t}}),l=new Map,u=new Map(e.lines.map((e,t)=>[e.id,t+1])),d=new Set;for(let t=0;t<e.lines.length;t++){let n=a.get(t)??t,r=e.lines[t],s=e.lines[n],u=i.has(t)&&n>t,f=!u&&(n!==t||a.has(t)),p;for(let r of e.lines.slice(t,n+1))if(l.set(r.id,o.length),f&&/^\s*#(?:if|else|end\s+if|for|while|repeat|loop)\b/i.test(r.text)&&d.add(r.id),u){let t=_n(r.text);t&&((p??={})[e.lines.indexOf(r)+1]=t.map(e=>r.text.slice(e.start,e.end)))}o.push({id:r.id,text:jn(e.source.slice(r.start,s.end)),html:``,parts:[],start:r.start,end:s.end,lineNumber:t+1,control:f,table:u,cells:p,rawText:n===t&&c[t].text,htmlDirective:n===t&&c[t].directive,evaluated:e.lines.slice(t,n+1).every(e=>je.get(e.id)===e.text)}),t=n}for(let[e,n]of t.entries()){let t=l.get(n.lineId);t!==void 0&&(!d.has(n.lineId)||n.status===`error`)&&(o[t].html+=n.html,o[t].parts.push({html:n.html,text:n.text,containers:n.containers??[],order:e,lineNumber:u.get(n.lineId)}))}let f=new Set(t.filter(e=>!d.has(e.lineId)||e.status===`error`).map(e=>e.lineId));return e.lines.forEach((e,t)=>{let n=l.get(e.id),i=n===void 0?void 0:o[n];i?.control&&!r.has(i.lineNumber-1)&&i.html.trim()&&e.text.trim()&&!f.has(e.id)&&(i.hiddenLines??=[]).push({number:t+1,text:e.text})}),o}function K(){if(!Te||!y.value?.contentWindow)return;let e=U.value,t=Fe(),n=O.snapshot().selection,r=O.snapshot().activeLineId,i=Math.max(0,t.findIndex(e=>e.id===r||n&&n.end>=e.start&&n.end<=e.end)),a=t[i];y.value.contentWindow.postMessage({type:`update`,rows:t,activeIndex:i,editing:!M.value&&L,readOnly:M.value,caret:a&&n?Mn(e.source.slice(a.start,a.end),Math.max(0,n.end-a.start)):0,anchor:a&&n?Mn(e.source.slice(a.start,a.end),Math.max(0,n.start-a.start)):0,pending:e.evaluating&&!I.value,collapseHidden:k.value==="default"||M.value,css:A.value===`classic`?[...Ae,ln]:Ae,ackSession:De?.session,ackSequence:De?.sequence},`*`)}function q(e){let t=[];for(let n of e){if(!/<h[1-5]\b/i.test(n.html))continue;let e=new DOMParser().parseFromString(n.html,`text/html`);for(let r of e.body.querySelectorAll(`h1, h2, h3, h4, h5`)){let e=(r.textContent??``).replace(/\s+/g,` `).trim();e&&t.push({level:Number(r.tagName[1]),text:e,lineId:n.lineId})}}return t}function Ie(){!Te||!y.value?.contentWindow||y.value.contentWindow.postMessage({type:`completions`,items:[...Se,...xe]},`*`)}async function Le(){try{let e=window.location.origin,t=await fetch(`${e}/api/calcpad/snippets`);if(!t.ok)return;xe=At((await t.json()).snippets??[]),Ie()}catch{}}Le();async function Re(e){if(we?.abort(),!e.trim()){be.value=[],Se=[],Ie();return}let t=we=new AbortController;try{let n=window.location.origin,r=await fetch(`${n}/api/calcpad/definitions`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({content:e,sourceFilePath:z.value}),signal:t.signal});if(!r.ok)return;let i=await r.json();be.value=(i.variables??[]).map(e=>{let t=(e.source??`local`)===`local`;return{name:e.name,expression:e.expression??``,line:t?e.lineNumber+1:void 0,file:t?void 0:e.sourceFile?.split(/[\\/]/).pop()||`include`}}).sort((e,t)=>e.name.localeCompare(t.name,void 0,{sensitivity:`base`})),Se=[...be.value.map(e=>({label:e.name,insert:e.name,detail:`variable`,line:e.line,user:!0})),...(i.functions??[]).map(e=>({label:e.name,insert:`${e.name}(§)`,display:`${e.name}(${(e.parameters??[]).join(`; `)})`,detail:`function`,user:!0})),...(i.macros??[]).map(e=>({label:e.name,insert:e.parameters?.length?`${e.name}(§)`:e.name,display:e.parameters?.length?`${e.name}(${e.parameters.join(`; `)})`:e.name,detail:`macro`,user:!0}))],Ie()}catch{}}let J=B.subscribe(e=>{U.value=e,e.result&&(ke=e.result.blocks,je=new Map(e.lines.map(e=>[e.id,e.text])),ye.value=q(e.result.blocks),Ce!==e.documentVersion&&(Ce=e.documentVersion,Re(e.source)),Me?.version===e.documentVersion&&(Ae=Me.css)),Ee||(Ee=!0,queueMicrotask(()=>{Ee=!1,K()}))});function ze(e){if(e.source!==y.value?.contentWindow||!e.data||typeof e.data.type!=`string`)return;let t=e.data;if(t.type===`ready`)Te=!0,K(),Ie();else if(M.value&&![`save`,`heading`].includes(t.type))return;else if(t.type===`activate`&&typeof t.id==`string`)L&&H.commit(),I.value=!1,L=!0,R=void 0,H.activate(t.id),K();else if(t.type===`commit`)H.commit(),I.value=!1,L=!1,R=void 0,K();else if(t.type===`cell`&&Number.isInteger(t.line)&&Number.isInteger(t.index)&&typeof t.text==`string`){let e=U.value.lines[t.line-1],n=e&&_n(e.text)?.[t.index];if(!e||!n)return;L&&H.commit();let r=t.text.replace(/[\r\n]+/g,` `),i=U.value.source.slice(0,e.start+n.start)+r+U.value.source.slice(e.start+n.end);I.value=!1,L=!1,R=void 0,H.applyEditorSource(i,{start:e.start,end:e.start}),H.commit(),K()}else if(t.type===`heading`&&Number.isInteger(t.level))We(t.level);else if(t.type===`save`)t.as===!0?_t():gt();else if(t.type===`move`&&(t.delta===-1||t.delta===1)){let e=Fe(),n=O.snapshot().selection,r=e.findIndex(e=>n&&n.end>=e.start&&n.end<=e.end),i=e[r+t.delta];if(i)H.commit(),I.value=!1,R=void 0,H.activate(i.id,t.delta<0?i.end:i.start),K();else if(t.append===!0&&r>=0&&e[r].text.trim()){let t=U.value.source.includes(`\r
`)?`\r
`:`
`,n=U.value.source.slice(0,e[r].end)+t+U.value.source.slice(e[r].end),i=e[r].end+t.length;I.value=!1,R=void 0,H.applyEditorSource(n,{start:i,end:i}),H.commit();let a=B.snapshot().lines.find(e=>i>=e.start&&i<=e.end);a&&H.activate(a.id,i),K()}}else if(t.type===`selection`&&typeof t.id==`string`&&Number.isInteger(t.start)&&Number.isInteger(t.end)){let e=Fe().find(e=>e.id===t.id);if(e&&t.start>=0&&t.end>=t.start&&t.end<=e.text.length){let n=U.value.source.slice(e.start,e.end);O.setSelection({start:e.start+Nn(n,t.start),end:e.start+Nn(n,t.end)})}}else if(t.type===`edit`&&typeof t.id==`string`&&typeof t.session==`string`&&typeof t.text==`string`&&Number.isInteger(t.sequence)&&t.sequence>0&&Number.isInteger(t.start)&&Number.isInteger(t.end))Be(t.id,t.session,t.sequence,t.text,t.start,t.end);else if(t.type===`command`&&[`greek`,`bold`,`italic`].includes(t.name)&&typeof t.id==`string`&&typeof t.session==`string`&&typeof t.text==`string`&&Number.isInteger(t.sequence)&&t.sequence>0&&Number.isInteger(t.start)&&Number.isInteger(t.end)&&t.start>=0&&t.end>=t.start&&t.end<=t.text.length){let e=Cn(t.name,{text:t.text,start:t.start,end:t.end});Be(t.id,t.session,t.sequence,e?.text??t.text,e?.start??t.start,e?.end??t.end)}}function Be(e,t,n,r,i,a){if(i<0||a<i||a>r.length)return;if(!R||R.session!==t){let n=Fe().find(t=>t.id===e);if(!n)return;R={session:t,start:n.start,end:n.end}}let o=Pn(r,U.value.source),s=U.value.source.slice(0,R.start)+o+U.value.source.slice(R.end);R.end=R.start+o.length,De={session:t,sequence:n},I.value=!0,H.applyEditorSource(s,{start:R.start+Nn(o,i),end:R.start+Nn(o,a)}),K()}window.addEventListener(`message`,ze),B.evaluate();function Ve(e,t){let n=e[0];for(let r of e)r.lineNumber<=t&&(n=r);return n}function He(e,t){if(M.value){let t=U.value.lines[e-1],n=C.value;if(!t||!n)return;let r=Mn(U.value.source,t.start);n.focus(),n.setSelectionRange(r,r);let i=parseFloat(getComputedStyle(n).lineHeight)||20,a=N.value?(e-1)*i:ue.value.slice(0,e-1).reduce((e,t)=>e+t,0);n.scrollTop=Math.max(0,a-2*i);return}let n=Ve(Fe(),e);n&&y.value?.contentWindow?.postMessage({type:`scrollTo`,id:n.id,nth:t},`*`)}function Ue(e){let t=ye.value[e],n=U.value.lines.findIndex(e=>e.id===t?.lineId);if(n<0)return;if(M.value){He(n+1);return}let r=Fe(),i=Ve(r,n+1),a=e=>U.value.lines.findIndex(t=>t.id===e)+1,o=ye.value.slice(0,e).filter(e=>Ve(r,a(e.lineId))===i).length;He(n+1,o)}function We(e){if(!Number.isInteger(e)||e<1||e>6)return;let t=U.value,n=O.snapshot().selection,r=(n&&t.lines.find(e=>n.end>=e.start&&n.end<=e.end))??t.lines[0],i=t.source.includes(`\r
`)?`\r
`:`
`,a=`<h${e}>`,o=`</h${e}>`,s=/^(\s*['"]\s*)<h[1-6](\s[^>]*)?>([\s\S]*?)<\/h[1-6]>\s*$/i.exec(r.text),c=/^(\s*)(['"])([^'"]*)$/.exec(r.text),l=r.start,u=r.end,d,f;s?(d=`${s[1]}<h${e}${s[2]??``}>${s[3]}${o}`,f=l+d.length-o.length):r.text.trim()?c?(d=`${c[1]}${c[2]}${a}${c[3].trim()}${o}`,f=l+d.length-o.length):(l=u=r.end,d=`${i}'${a}${o}`,f=l+i.length+1+a.length):(d=`'${a}${o}`,f=l+1+a.length);let p=t.source.slice(0,l)+d+t.source.slice(u);I.value=!0,R=void 0,H.applyEditorSource(p,{start:f,end:f}),Ge(p,f)}function Ge(e,t){let n=B.snapshot().lines.find(e=>t>=e.start&&t<=e.end);n&&H.activate(n.id,t),M.value?c(()=>{let n=Mn(e,t);C.value?.focus(),C.value?.setSelectionRange(n,n)}):(L=!0,K())}function Ke(e){let t=U.value,n=O.snapshot().selection,r=Math.max(0,t.lines.findIndex(e=>n&&n.end>=e.start&&n.end<=e.end)),i=t.lines[r],a=t.source.includes(`\r
`)?`\r
`:`
`,o=e.join(a),s=!i.text.trim(),c=r+1<t.lines.length,l=s?i.start:i.end,u=(s?``:a)+o;c||(u+=a);let d=t.source.slice(0,l)+u+t.source.slice(i.end),f=l+u.length+(c?a.length:0);H.commit(),R=void 0,H.applyEditorSource(d,{start:f,end:f}),H.commit(),I.value=!1,Ge(d,f)}function qe(e){let t=C.value;if(!t)return;let n=Cn(e,{text:t.value,start:t.selectionStart,end:t.selectionEnd});n&&(t.value=n.text,t.setSelectionRange(n.start,n.end),Xe({target:t}))}let Je={g:`greek`,b:`bold`,i:`italic`};function Ye(e){if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()===`s`){e.preventDefault(),M.value&&Ze(),e.shiftKey?_t():gt();return}if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;let t=Je[e.key.toLowerCase()];if(t){M.value&&document.activeElement===C.value&&(e.preventDefault(),qe(t));return}/^[1-6]$/.test(e.key)&&(e.preventDefault(),M.value&&Ze(),We(Number(e.key)))}window.addEventListener(`keydown`,Ye);function Xe(e){let t=e.target;L=!0,R=void 0,I.value=!0;let n=Fn(U.value.source,t.value,{start:t.selectionStart,end:t.selectionEnd});H.applyEditorSource(n.source,n.selection)}function Ze(){C.value&&O.setSelection({start:Nn(U.value.source,C.value.selectionStart),end:Nn(U.value.source,C.value.selectionEnd)})}function Qe(){M.value&&(H.commit(),I.value=!1,L=!1)}function $e(){C.value&&(se.value&&(se.value.scrollTop=C.value.scrollTop),T.value&&(T.value.scrollTop=C.value.scrollTop,T.value.scrollLeft=C.value.scrollLeft))}async function et(){if(!(!M.value||!C.value)){if(N.value){$e();return}le.value=C.value.clientWidth,await c(),!(!M.value||N.value||!ce.value)&&(ue.value=Array.from(ce.value.children,e=>e.getBoundingClientRect().height),await c(),$e())}}let tt=new ResizeObserver(()=>{et()});o(C,(e,t)=>{t&&tt.unobserve(t),e&&tt.observe(e)}),o([()=>U.value.source,N,M],()=>{c(et)});async function nt(e){let t=e.target.value;if(t!==`source-all`&&t!==`focused-rendered`&&t!=="default"&&t!==`report`)return;let n=k.value;if(n===`source-all`&&Ze(),H.commit(),I.value=!1,L=!1,R=void 0,k.value=t,O.setMode(t),M.value){K(),await c();let e=O.snapshot().selection;e&&C.value&&C.value.setSelectionRange(Mn(U.value.source,e.start),Mn(U.value.source,e.end)),C.value?.focus(),$e()}else if(t===`focused-rendered`||t==="default"){let e=O.snapshot().selection,t=U.value.lines.find(t=>e&&e.end>=t.start&&e.end<=t.end)??U.value.lines[0];t&&H.activate(t.id,e?.end),L=n===`source-all`,K()}else await st()}function rt(){G.value&&!window.confirm(`Discard the current unsaved changes and start a new file?`)||(H.commit(),z.value=void 0,ke=[],je.clear(),Ae=[],Me=void 0,I.value=!1,E.value=``,D.value=`Untitled.cpd`,L=!0,R=void 0,W.value=``,k.value=`default`,O.setMode(`default`),ge++,P.value=``,B.replaceSource(``,{evaluate:!1}),H.activate(B.snapshot().lines[0].id),B.evaluate(),K())}let it=()=>window.location.origin;async function at(e,t){return fetch(`${it()}/api/calcpad/${e}`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t)})}async function ot(e,t,n){if(!e.trim())return``;let r=await at(`convert`,{content:e,sourceFilePath:t,forPrint:!0,inlineLocalImages:!0});if(!r.ok)throw Error(await r.text()||`Calcpad server returned ${r.status}.`);let i=await r.text(),a=rn(i),o=Dt.sanitize(i,{WHOLE_DOCUMENT:!0,USE_PROFILES:{html:!0,svg:!0,svgFilters:!0},ADD_TAGS:[`a1`,`a2`,`a3`,`a4`],FORBID_TAGS:[`script`,`link`,`meta`,`base`,`iframe`,`form`,`button`,`object`,`embed`,`foreignObject`],FORBID_ATTR:[`srcset`,`action`,`formaction`]}),s=new DOMParser().parseFromString(o,`text/html`),c=s.createElement(`style`);c.textContent=Ne,s.head.prepend(c),X(s),an(s,a??(j.value?en:void 0));let l=s.createElement(`style`);if(l.textContent=`table{border-collapse:collapse}table.header{border-collapse:collapse;border-spacing:0}`,s.body.prepend(l),j.value&&await on(s),n===`classic`){let e=s.createElement(`style`);e.dataset.equationStyle=`classic`,e.textContent=ln,s.body.appendChild(e)}let u=s.createElement(`meta`);return u.httpEquiv=`Content-Security-Policy`,u.content=`default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'`,s.head.prepend(u),`<!doctype html>\n${s.documentElement.outerHTML}`}async function st(){let e=++ge,t=U.value.source,n=z.value,r=he.value,i=A.value;_e=t,ve=n,P.value=``;try{let a=await ot(t,n,i);if(a&&r){let[e,t,n]=await Promise.all([ct(a),p(()=>import(`./pdf.min-BIpBEUja.js`),[]),p(()=>import(`./pdf.worker.min-BNd24qdH.js`),[])]);a=_({pdf:await e.arrayBuffer(),libSource:t.default,workerSource:n.default,theme:`light`})}e===ge&&k.value===`report`&&(P.value=a,E.value=``)}catch(t){e===ge&&k.value===`report`&&(E.value=`Unable to render report: ${t instanceof Error?t.message:String(t)}`)}}async function ct(e){let t=await at(`pdf`,{html:e,staticHtml:!0});if(!t.ok){let e=await t.text(),n=e;try{let t=JSON.parse(e);n=t.message||t.error||e}catch{}throw Error(n||`Calcpad server returned ${t.status}.`)}return t.blob()}async function lt(){if(!F.value){H.commit(),I.value=!1,L=!1,R=void 0,K(),F.value=!0;try{let e=await ot(U.value.source,z.value,A.value);if(!e)throw Error(`The worksheet is empty.`);let t=URL.createObjectURL(await ct(e)),n=document.createElement(`a`);n.href=t,n.download=D.value.replace(/\.cpd$/i,``)+`.pdf`,n.click(),setTimeout(()=>URL.revokeObjectURL(t),1e3),E.value=``}catch(e){E.value=`Unable to export PDF: ${e instanceof Error?e.message:String(e)}`}finally{F.value=!1}}}let ut=e=>e?.replace(/[\\/][^\\/]*$/,``);function dt(e){H.commit(),z.value=e.path,ke=[],je.clear(),Ae=[],Me=void 0,I.value=!1,E.value=``,D.value=e.path.split(/[\\/]/).pop()||e.path,L=!1,R=void 0,W.value=e.content,B.replaceSource(e.content,{evaluate:!1}),H.activate(B.snapshot().lines[0].id),B.evaluate(),K(),k.value===`report`&&st()}async function ft(){if(!(G.value&&!window.confirm(`Discard the current unsaved changes and open another file?`))){me.value=!0;try{let e=await at(`local-worksheet/pick`,{});if(e.status===204)return;if(!e.ok)throw Error(await e.text());dt(await e.json())}catch(e){E.value=`Unable to open file: ${e instanceof Error?e.message:String(e)}`}finally{me.value=!1}}}async function pt(e){if(e!==z.value&&!(G.value&&!window.confirm(`Discard the current unsaved changes and open another file?`)))try{let t=await at(`local-worksheet`,{path:e});if(!t.ok)throw Error(await t.text());dt(await t.json())}catch(e){E.value=`Unable to open file: ${e instanceof Error?e.message:String(e)}`}}function mt(){let e=URL.createObjectURL(new Blob([U.value.source],{type:`text/plain;charset=utf-8`})),t=document.createElement(`a`);t.href=e,t.download=D.value,t.click(),setTimeout(()=>URL.revokeObjectURL(e),1e3)}async function ht(e){H.commit();let t=U.value.source,n=await at(`local-worksheet/save`,{path:e,content:t});if(!n.ok)throw Error(await n.text());let r=e!==z.value;z.value=e,D.value=e.split(/[\\/]/).pop()||e,W.value=t,E.value=``,r&&B.evaluate()}async function gt(){try{z.value?await ht(z.value):await _t()}catch(e){E.value=`Unable to save file: ${e instanceof Error?e.message:String(e)}`}}async function _t(){try{let e=await at(`local-file/pick`,{kind:`save`,directory:ut(z.value),name:D.value});if(e.status===501){mt();return}if(e.status===204)return;if(!e.ok)throw Error(await e.text());await ht((await e.json()).path)}catch(e){E.value=`Unable to save file: ${e instanceof Error?e.message:String(e)}`}}async function Y(){try{let e=await at(`local-file/pick`,{kind:`image`,directory:ut(z.value)}),t;if(e.status===501)t=window.prompt(`Image path or URL`);else if(e.status===204)return;else if(e.ok)t=(await e.json()).path;else throw Error(await e.text());if(!t?.trim())return;let n=ut(z.value),r=(n&&/^[a-z]:[\\/]/i.test(t)?jt(n,t):t.trim()).replace(/\\/g,`/`),i=(r.split(`/`).pop()??``).replace(/"/g,`&quot;`);Ke([`'<img style="width:60vw;" src="${r.replace(/"/g,`&quot;`)}" alt="${i}">`])}catch(e){E.value=`Unable to insert image: ${e instanceof Error?e.message:String(e)}`}}let vt=e(!1),yt=e(3),bt=e(3);function xt(){let e=Math.min(50,Math.max(1,Math.floor(yt.value)||1)),t=Math.min(20,Math.max(1,Math.floor(bt.value)||1)),n=[`'<table class="bordered">`,`'<thead>`,`'<tr>${Array.from({length:t},(e,t)=>`<th>col ${t+1}</th>`).join(``)}</tr>`,`'</thead>`,`'<tbody>`];for(let r=1;r<=e;r++)n.push(`'<tr>${Array.from({length:t},(e,t)=>`<td>'${r}${t+1}'</td>`).join(``)}</tr>`);n.push(`'</tbody>`,`'</table>`),vt.value=!1,Ke(n)}let St=(()=>{try{return JSON.parse(localStorage.getItem(Br)??`{}`)}catch{return{}}})(),Ct=e(St.left!==!1),wt=e(St.right!==!1);function Tt(e){(e===`left`?Ct:wt).value=!(e===`left`?Ct:wt).value,localStorage.setItem(Br,JSON.stringify({left:Ct.value,right:wt.value}))}let Et=e(!1),Ot=[[`Enter`,`Finish the line and go to the next`],[`Shift+Enter`,`New line inside the same box`],[`Esc`,`Close suggestions, then finish editing`],[`Tab / ↑ ↓`,`Accept / move through suggestions; Tab jumps between placeholders`],[`Ctrl+1 … Ctrl+6`,`Heading 1 … 6`],[`Ctrl+G`,`Latin ↔ Greek letter`],[`Ctrl+B / Ctrl+I`,`Bold / italic`],[`Ctrl+S`,`Save`],[`Ctrl+Shift+S`,`Save as`]];function Z(e){G.value&&(e.preventDefault(),e.returnValue=``)}function kt(){H.commit(),pe.value=``;try{ne({destination:`standard`,source:U.value.source,filePath:z.value??null,title:D.value,dirty:G.value})}catch(e){pe.value=`Unable to switch editor: ${e instanceof Error?e.message:String(e)}`;return}window.removeEventListener(`beforeunload`,Z),window.location.assign(`/`)}window.addEventListener(`beforeunload`,Z),o(A,e=>{localStorage.setItem(Rr,e),K(),k.value===`report`&&st()}),o(j,e=>{localStorage.setItem(zr,String(e)),B.evaluate(),k.value===`report`&&st()});let Mt,Nt;async function Pt(e,t,n){try{let r=window.location.origin,i=await fetch(`${r}/api/calcpad/highlight`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({content:e,includeText:!1,sourceFilePath:t}),signal:n.signal});if(!i.ok)throw Error(`server returned ${i.status}`);let a=await i.json();if(!Array.isArray(a.tokens))throw Error(`invalid response`);n.signal.aborted||(de.value=Rn(e,a.tokens))}catch(e){n.signal.aborted||(fe.value=`Syntax highlighting unavailable: ${e instanceof Error?e.message:String(e)}`)}}return o([()=>U.value.source,z,M],([e,t,n])=>{if(Mt!==void 0&&clearTimeout(Mt),Nt?.abort(),de.value=Rn(e,[]),fe.value=``,n&&e.trim()){let n=new AbortController;Nt=n,Mt=setTimeout(()=>void Pt(e,t,n),120)}},{immediate:!0}),o(de,()=>{c($e)}),o([()=>U.value.source,z],([e,t])=>{k.value===`report`&&(e!==_e||t!==ve)&&st()}),k.value===`report`&&st(),a(()=>{window.removeEventListener(`message`,ze),window.removeEventListener(`keydown`,Ye),we?.abort(),tt.disconnect(),Nt?.abort(),Mt!==void 0&&clearTimeout(Mt),window.removeEventListener(`beforeunload`,Z),J(),H.dispose(),B.dispose()}),(e,a)=>(l(),i(`div`,Kn,[n(`header`,null,[a[29]||=n(`strong`,null,`Calcpad WYSIWYG`,-1),n(`span`,qn,[n(`button`,{type:`button`,class:`icon-button`,title:`New`,"aria-label":`New .cpd`,onClick:rt},[s(Q,{name:`new`})]),n(`button`,{type:`button`,class:`icon-button`,title:`Open…`,"aria-label":`Open .cpd`,disabled:me.value,onClick:ft},[s(Q,{name:`open`})],8,Jn),n(`button`,{type:`button`,class:`icon-button`,title:`Save (Ctrl+S)`,"aria-label":`Save .cpd`,onClick:gt},[s(Q,{name:`save`})]),n(`button`,{type:`button`,class:`icon-button`,title:`Save As… (Ctrl+Shift+S)`,"aria-label":`Save As .cpd`,onClick:_t},[s(Q,{name:`saveAs`})]),n(`button`,{type:`button`,class:`icon-button`,title:`Download a copy`,"aria-label":`Download .cpd`,onClick:mt},[s(Q,{name:`download`})]),n(`button`,{type:`button`,class:`icon-button`,title:`Export to PDF`,"aria-label":`Export to PDF`,disabled:F.value,onClick:lt},[s(Q,{name:`pdf`})],8,Yn)]),n(`span`,Xn,[n(`button`,{type:`button`,class:`icon-button`,title:`Insert image…`,"aria-label":`Insert image`,onMousedown:a[0]||=w(()=>{},[`prevent`]),onClick:Y},[s(Q,{name:`image`})],32),n(`span`,Zn,[n(`button`,{type:`button`,class:`icon-button`,title:`Insert table…`,"aria-label":`Insert table`,"aria-expanded":vt.value,onMousedown:a[1]||=w(()=>{},[`prevent`]),onClick:a[2]||=e=>vt.value=!vt.value},[s(Q,{name:`table`})],40,Qn),vt.value?(l(),i(`form`,{key:0,class:`popover`,"aria-label":`Insert table`,onSubmit:w(xt,[`prevent`]),onKeydown:a[5]||=f(e=>vt.value=!1,[`esc`])},[n(`label`,null,[a[19]||=r(`Rows `,-1),S(n(`input`,{"onUpdate:modelValue":a[3]||=e=>yt.value=e,type:`number`,min:`1`,max:`50`,autofocus:``},null,512),[[g,yt.value,void 0,{number:!0}]])]),n(`label`,null,[a[20]||=r(`Columns `,-1),S(n(`input`,{"onUpdate:modelValue":a[4]||=e=>bt.value=e,type:`number`,min:`1`,max:`20`},null,512),[[g,bt.value,void 0,{number:!0}]])]),a[21]||=n(`button`,{type:`submit`},`Insert`,-1)],32)):d(``,!0)])]),n(`span`,$n,[(l(),i(oe,null,t(5,e=>n(`button`,{key:e,type:`button`,title:`Heading ${e} (Ctrl+${e})`,"aria-label":`Heading ${e}`,onMousedown:a[6]||=w(()=>{},[`prevent`]),onClick:t=>We(e)},`H`+v(e),41,er)),64))]),n(`label`,null,[a[23]||=r(`Display mode `,-1),n(`select`,{value:k.value,onChange:nt},[...a[22]||=[n(`option`,{value:`source-all`},`Full code`,-1),n(`option`,{value:`focused-rendered`},`Working`,-1),n(`option`,{value:`default`},`Default`,-1),n(`option`,{value:`report`},`Report`,-1)]],40,tr)]),M.value?(l(),i(`label`,nr,[S(n(`input`,{"onUpdate:modelValue":a[7]||=e=>N.value=e,type:`checkbox`},null,512),[[te,N.value]]),a[24]||=r(` Unwrapped code`,-1)])):d(``,!0),n(`label`,null,[a[26]||=r(`Equation style `,-1),S(n(`select`,{"onUpdate:modelValue":a[8]||=e=>A.value=e},[...a[25]||=[n(`option`,{value:`worksheet`},`Worksheet`,-1),n(`option`,{value:`classic`},`Classic Calcpad`,-1)]],512),[[b,A.value]])]),n(`label`,rr,[S(n(`input`,{"onUpdate:modelValue":a[9]||=e=>j.value=e,type:`checkbox`},null,512),[[te,j.value]]),a[27]||=r(` Auto contents`,-1)]),k.value===`report`?(l(),i(`label`,ir,[S(n(`input`,{"onUpdate:modelValue":a[10]||=e=>he.value=e,type:`checkbox`,onChange:st},null,544),[[te,he.value]]),a[28]||=r(` Page view`,-1)])):d(``,!0),n(`span`,ar,[r(v(D.value),1),G.value?(l(),i(`span`,or,` ●`)):d(``,!0)]),a[30]||=n(`span`,{class:`spacer`},null,-1),n(`span`,sr,[n(`button`,{type:`button`,class:`icon-button`,title:`Toggle left pane`,"aria-label":`Toggle left pane`,"aria-pressed":Ct.value,onClick:a[11]||=e=>Tt(`left`)},[s(Q,{name:`paneLeft`})],8,cr),n(`button`,{type:`button`,class:`icon-button`,title:`Toggle right pane`,"aria-label":`Toggle right pane`,"aria-pressed":wt.value,onClick:a[12]||=e=>Tt(`right`)},[s(Q,{name:`paneRight`})],8,lr),n(`span`,ur,[n(`button`,{type:`button`,class:`icon-button`,title:`Keyboard shortcuts`,"aria-label":`Keyboard shortcuts`,"aria-expanded":Et.value,onClick:a[13]||=e=>Et.value=!Et.value},[s(Q,{name:`keyboard`})],8,dr),Et.value?(l(),i(`div`,{key:0,class:`popover shortcuts`,role:`dialog`,"aria-label":`Keyboard shortcuts`,onKeydown:a[14]||=f(e=>Et.value=!1,[`esc`])},[n(`table`,null,[(l(),i(oe,null,t(Ot,([e,t])=>n(`tr`,{key:e},[n(`th`,fr,v(e),1),n(`td`,null,v(t),1)])),64))])],32)):d(``,!0)]),n(`a`,{class:`icon-button`,href:Vr,target:`_blank`,rel:`noopener`,title:`Open the Calcpad documentation`,"aria-label":`Help`},[s(Q,{name:`help`})])]),n(`a`,{href:`/`,onClick:w(kt,[`prevent`])},`Standard editor`)]),a[35]||=n(`p`,{class:`notice`},`Experimental view. Remote images are blocked in the isolated preview.`,-1),pe.value?(l(),i(`p`,pr,v(pe.value),1)):d(``,!0),E.value?(l(),i(`p`,mr,v(E.value),1)):U.value.evaluating?(l(),i(`p`,hr,v(I.value?`Editing; calculation paused`:`Calculating…`),1)):(l(),i(`p`,gr,`Ready`)),M.value&&fe.value?(l(),i(`p`,_r,v(fe.value),1)):d(``,!0),n(`div`,vr,[Ct.value?(l(),i(`aside`,yr,[n(`div`,br,[a[31]||=n(`span`,null,`Document`,-1),n(`button`,{type:`button`,class:`icon-button`,title:`Collapse left pane`,"aria-label":`Collapse left pane`,onClick:a[15]||=e=>Tt(`left`)},[s(Q,{name:`close`})])]),n(`nav`,xr,[a[32]||=n(`h2`,null,`Outline`,-1),ye.value.length?(l(),i(`ul`,Cr,[(l(!0),i(oe,null,t(ye.value,(e,t)=>(l(),i(`li`,{key:t},[n(`button`,{type:`button`,style:re({paddingLeft:`${(e.level-1)*14+6}px`}),title:e.text,onClick:e=>Ue(t)},v(e.text),13,wr)]))),128))])):(l(),i(`p`,Sr,`No headings (levels 1–5).`))]),n(`section`,Tr,[a[33]||=n(`h2`,null,`Variables`,-1),be.value.length?(l(),i(`ul`,Dr,[(l(!0),i(oe,null,t(be.value,e=>(l(),i(`li`,{key:`${e.file??``}:${e.name}`},[n(`button`,{type:`button`,disabled:e.line===void 0,title:e.file?`${e.name} (${e.file})`:`${e.name} = ${e.expression}`,onClick:t=>He(e.line)},[n(`strong`,null,v(e.name),1),e.expression?(l(),i(`code`,kr,`= `+v(e.expression),1)):d(``,!0)],8,Or)]))),128))])):(l(),i(`p`,Er,`No variables defined.`))])])):(l(),i(`button`,{key:1,type:`button`,class:`rail`,title:`Expand left pane`,"aria-label":`Expand left pane`,onClick:a[16]||=e=>Tt(`left`)},`Outline · Variables`)),S(n(`div`,{class:x([`source-view`,{"source-wrapped":!N.value}])},[n(`div`,{ref_key:`sourceGutter`,ref:se,class:`source-gutter`,"aria-hidden":`true`},[(l(!0),i(oe,null,t(U.value.lines,(e,t)=>(l(),i(`div`,{key:t,style:re(!N.value&&ue.value[t]?{height:`${ue.value[t]}px`}:void 0)},v(t+1),5))),128))],512),n(`div`,Ar,[N.value?d(``,!0):(l(),i(`div`,{key:0,ref_key:`sourceMirror`,ref:ce,class:`source-mirror`,"aria-hidden":`true`,style:re({width:`${le.value}px`})},[(l(!0),i(oe,null,t(U.value.lines,(e,t)=>(l(),i(`div`,{key:t},v(e.text||`\xA0`),1))),128))],4)),n(`pre`,{ref_key:`sourceHighlight`,ref:T,class:`source-highlight`,"aria-hidden":`true`,style:re(N.value?void 0:{width:`${le.value}px`}),innerHTML:de.value},null,12,jr),n(`textarea`,{ref_key:`sourceEditor`,ref:C,class:`source-editor`,"aria-label":`Worksheet source`,spellcheck:`false`,wrap:N.value?`off`:`soft`,value:ae(jn)(U.value.source),onInput:Xe,onScroll:$e,onSelect:Ze,onBlur:Qe},null,40,Mr)])],2),[[h,M.value]]),S(n(`iframe`,{ref_key:`frame`,ref:y,class:x({"split-preview":M.value}),title:`Rendered worksheet`,sandbox:`allow-scripts`,srcdoc:ae(V),onLoad:K},null,42,Nr),[[h,k.value===`focused-rendered`||k.value==="default"||M.value]]),k.value===`report`&&P.value?(l(),i(`iframe`,{key:he.value?`pages`:`html`,title:`Worksheet report`,sandbox:he.value?`allow-scripts`:``,srcdoc:P.value},null,8,Pr)):k.value===`report`?(l(),i(`div`,Fr)):d(``,!0),wt.value?(l(),i(`aside`,Ir,[n(`div`,Lr,[a[34]||=n(`span`,null,`Files`,-1),n(`button`,{type:`button`,class:`icon-button`,title:`Collapse right pane`,"aria-label":`Collapse right pane`,onClick:a[17]||=e=>Tt(`right`)},[s(Q,{name:`close`})])]),s(Xt,{current:z.value,folder:ut(z.value),onOpen:pt},null,8,[`current`,`folder`])])):(l(),i(`button`,{key:5,type:`button`,class:`rail`,title:`Expand right pane`,"aria-label":`Expand right pane`,onClick:a[18]||=e=>Tt(`right`)},`Files`))])]))}}),[[`__scopeId`,`data-v-62fef4a6`]])).mount(`#app`);