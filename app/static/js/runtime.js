// @observablehq/runtime v5.9.9 Copyright 2024 Observable, Inc.
function e(e,t,n){
    n=n||{};
    var r=e.ownerDocument,a=r.defaultView.CustomEvent;
    "function"==typeof a?a=new a(t,{detail:n}):((a=r.createEvent("Event")).initEvent(t,!1,!1),a.detail=n),e.dispatchEvent(a)
}
    
function t(e){
    return Array.isArray(e)||e instanceof Int8Array||e instanceof Int16Array||e instanceof Int32Array||e instanceof Uint8Array||e instanceof Uint8ClampedArray||e instanceof Uint16Array||e instanceof Uint32Array||e instanceof Float32Array||e instanceof Float64Array
}

function n(e){return e===(0|e)+""}

function r(e){const t=document.createElement("span");return t.className="observablehq--cellname",t.textContent=`${e} = `,t}

const a=Symbol.prototype.toString;

function o(e){return a.call(e)}

const{getOwnPropertySymbols:i,prototype:{hasOwnProperty:s}}=Object,{toStringTag:c}=Symbol,l={},u=i;

function f(e,t){return s.call(e,t)}

function d(e){return e[c]||e.constructor&&e.constructor.name||"Object"}

function p(e,t){
    try{
        const n=e[t];
        return n&&n.constructor,n
    }
    catch(e){return l}
}

const m=[{symbol:"@@__IMMUTABLE_INDEXED__@@",name:"Indexed",modifier:!0},{symbol:"@@__IMMUTABLE_KEYED__@@",name:"Keyed",modifier:!0},{symbol:"@@__IMMUTABLE_LIST__@@",name:"List",arrayish:!0},{symbol:"@@__IMMUTABLE_MAP__@@",name:"Map"},{symbol:"@@__IMMUTABLE_ORDERED__@@",name:"Ordered",modifier:!0,prefix:!0},{symbol:"@@__IMMUTABLE_RECORD__@@",name:"Record"},{symbol:"@@__IMMUTABLE_SET__@@",name:"Set",arrayish:!0,setish:!0},{symbol:"@@__IMMUTABLE_STACK__@@",name:"Stack",arrayish:!0}];

function h(e){
    try{
        let t=m.filter((({symbol:t})=>!0===e[t]));
        if(!t.length)return;
        const n=t.find((e=>!e.modifier)),r="Map"===n.name&&t.find((e=>e.modifier&&e.prefix)),a=t.some((e=>e.arrayish)),o=t.some((e=>e.setish));
        return{name:`${r?r.name:""}${n.name}`,symbols:t,arrayish:a&&!o,setish:o}}
    catch(e){
        return null
    }
}

const{getPrototypeOf:b,getOwnPropertyDescriptors:w}=Object,v=b({});

function y(n,a,o,i){
    let s,c,l,u,f=t(n);n instanceof Map?n instanceof n.constructor?(s=`Map(${n.size})`,c=_):(s="Map()",c=T):n instanceof Set?n instanceof n.constructor?(s=`Set(${n.size})`,c=g):(s="Set()",c=T):f?(s=`${n.constructor.name}(${n.length})`,c=C):(u=h(n))?(s=`Immutable.${u.name}${"Record"===u.name?"":`(${n.size})`}`,f=u.arrayish,c=u.arrayish?N:u.setish?E:A):i?(s=d(n),c=x):(s=d(n),c=T);const p=document.createElement("span");
    p.className="observablehq--expanded",o&&p.appendChild(r(o));const m=p.appendChild(document.createElement("a"));
    m.innerHTML="<svg width=8 height=8 class='observablehq--caret'>\n    <path d='M4 7L0 1h8z' fill='currentColor' />\n  </svg>",m.appendChild(document.createTextNode(`${s}${f?" [":" {"}`)),m.addEventListener("mouseup",(function(e){e.stopPropagation(),ie(p,L(n,null,o,i))})),c=c(n);for(let e=0;!(l=c.next()).done&&e<20;++e)p.appendChild(l.value);if(!l.done){const t=p.appendChild(document.createElement("a"));t.className="observablehq--field",t.style.display="block",t.appendChild(document.createTextNode("  … more")),t.addEventListener("mouseup",(function(t){t.stopPropagation(),p.insertBefore(l.value,p.lastChild.previousSibling);for(let e=0;!(l=c.next()).done&&e<19;++e)p.insertBefore(l.value,p.lastChild.previousSibling);l.done&&p.removeChild(p.lastChild.previousSibling),e(p,"load")}))}return p.appendChild(document.createTextNode(f?"]":"}")),p}function*_(e){for(const[t,n]of e)yield S(t,n);yield*T(e)}function*g(e){for(const t of e)yield q(t);yield*T(e)}function*E(e){for(const t of e)yield q(t)}function*C(e){for(let t=0,n=e.length;t<n;++t)t in e&&(yield $(t,p(e,t),"observablehq--index"));for(const t in e)!n(t)&&f(e,t)&&(yield $(t,p(e,t),"observablehq--key"));for(const t of u(e))yield $(o(t),p(e,t),"observablehq--symbol")}function*N(e){let t=0;for(const n=e.size;t<n;++t)yield $(t,e.get(t),!0)}function*x(e){for(const t in w(e))yield $(t,p(e,t),"observablehq--key");for(const t of u(e))yield $(o(t),p(e,t),"observablehq--symbol");const t=b(e);t&&t!==v&&(yield j(t))}function*T(e){for(const t in e)f(e,t)&&(yield $(t,p(e,t),"observablehq--key"));for(const t of u(e))yield $(o(t),p(e,t),"observablehq--symbol");const t=b(e);t&&t!==v&&(yield j(t))}
    function*A(e){for(const[t,n]of e)yield $(t,n,"observablehq--key")}function j(e){const t=document.createElement("div"),n=t.appendChild(document.createElement("span"));return t.className="observablehq--field",n.className="observablehq--prototype-key",n.textContent="  <prototype>",t.appendChild(document.createTextNode(": ")),t.appendChild(oe(e,void 0,void 0,void 0,!0)),t}function $(e,t,n){const r=document.createElement("div"),a=r.appendChild(document.createElement("span"));return r.className="observablehq--field",a.className=n,a.textContent=`  ${e}`,r.appendChild(document.createTextNode(": ")),r.appendChild(oe(t)),r}function S(e,t){const n=document.createElement("div");return n.className="observablehq--field",n.appendChild(document.createTextNode("  ")),n.appendChild(oe(e)),n.appendChild(document.createTextNode(" => ")),n.appendChild(oe(t)),n}function q(e){const t=document.createElement("div");return t.className="observablehq--field",t.appendChild(document.createTextNode("  ")),t.appendChild(oe(e)),t}function O(e){const t=window.getSelection();return"Range"===t.type&&(t.containsNode(e,!0)||t.anchorNode.isSelfOrDescendant(e)||t.focusNode.isSelfOrDescendant(e))}
    
    function L(e,n,a,o){let i,s,c,l,u=t(e);if(e instanceof Map?e instanceof e.constructor?(i=`Map(${e.size})`,s=k):(i="Map()",s=U):e instanceof Set?e instanceof e.constructor?(i=`Set(${e.size})`,s=M):(i="Set()",s=U):u?(i=`${e.constructor.name}(${e.length})`,s=R):(l=h(e))?(i=`Immutable.${l.name}${"Record"===l.name?"":`(${e.size})`}`,u=l.arrayish,s=l.arrayish?P:l.setish?I:D):(i=d(e),s=U),n){const t=document.createElement("span");
        return t.className="observablehq--shallow",a&&t.appendChild(r(a)),t.appendChild(document.createTextNode(i)),t.addEventListener("mouseup",(function(n){O(t)||(n.stopPropagation(),ie(t,L(e)))})),t
    }
    const f = document.createElement("span");
    f.className = "observablehq--collapsed";
    a && f.appendChild(r(a));
    
    const p = f.appendChild(document.createElement("a"));
    p.innerHTML = "<svg width=8 height=8 class='observablehq--caret'>\n    <path d='M7 4L1 8V0z' fill='currentColor' />\n  </svg>";
    p.appendChild(document.createTextNode(`${i}${u?" [":" {"}`));
    f.addEventListener("mouseup", (function(t) {
      O(f) || (t.stopPropagation(), ie(f, y(e, 0, a, o)));
    }), !0);
    
    s = s(e);
    for (let e = 0; !(c = s.next()).done && e < 20; ++e) {
      e > 0 && f.appendChild(document.createTextNode(", "));
      f.appendChild(c.value);
    }
    
    return (
      c.done || f.appendChild(document.createTextNode(", …")),
      f.appendChild(document.createTextNode(u ? "]" : "}")),
      f
    );
  }

  function* k(e) {
    for (const [t, n] of e) {
      yield z(t, n);
    }
    yield* U(e);
  }

  function* M(e) {
    for (const t of e) {
      yield oe(t, !0);
    }
    yield* U(e);
  }

  function* I(e) {
    for (const t of e) {
      yield oe(t, !0);
    }
  }

  function* P(e) {
    let t = -1, n = 0;
    for (const r = e.size; n < r; ++n) {
      n > t + 1 && (yield F(n - t - 1));
      yield oe(e.get(n), !0);
      t = n;
    }
    n > t + 1 && (yield F(n - t - 1));
  }

  function* R(e) {
    let t = -1, r = 0;
    for (const n = e.length; r < n; ++r) {
      r in e && (
        r > t + 1 && (yield F(r - t - 1)),
        yield oe(p(e, r), !0),
        t = r
      );
    }
    r > t + 1 && (yield F(r - t - 1));
    for (const t in e) {
      !n(t) && f(e, t) && (yield B(t, p(e, t), "observablehq--key"));
    }
    for (const t of u(e)) {
      yield B(o(t), p(e, t), "observablehq--symbol");
    }
  }

  function* U(e) {
    for (const t in e) {
      f(e, t) && (yield B(t, p(e, t), "observablehq--key"));
    }
    for (const t of u(e)) {
      yield B(o(t), p(e, t), "observablehq--symbol");
    }
  }

  function* D(e) {
    for (const [t, n] of e) {
      yield B(t, n, "observablehq--key");
    }
  }

  function F(e) {
    const t = document.createElement("span");
    t.className = "observablehq--empty";
    t.textContent = 1 === e ? "empty" : `empty × ${e}`;
    return t;
  }

  function B(e, t, n) {
    const r = document.createDocumentFragment();
    const a = r.appendChild(document.createElement("span"));
    a.className = n;
    a.textContent = e;
    r.appendChild(document.createTextNode(": "));
    r.appendChild(oe(t, !0));
    return r;
  }

  function z(e, t) {
    const n = document.createDocumentFragment();
    n.appendChild(oe(e, !0));
    n.appendChild(document.createTextNode(" => "));
    n.appendChild(oe(t, !0));
    return n;
  }

  function W(e, t) {
    if (e instanceof Date || (e = new Date(+e)), isNaN(e)) {
      return "function" == typeof t ? t(e) : t;
    }

    const n = e.getUTCHours();
    const r = e.getUTCMinutes();
    const a = e.getUTCSeconds();
    const o = e.getUTCMilliseconds();

    const formatYear = (i) => {
      return i < 0 ? `-${H(-i, 6)}` : i > 9999 ? `+${H(i, 6)}` : H(i, 4);
    };

    const year = e.getUTCFullYear();
    const monthPart = `${formatYear(year)}-${H(e.getUTCMonth() + 1, 2)}-${H(e.getUTCDate(), 2)}`;

    if (n || r || a || o) {
      const timePart = `T${H(n, 2)}:${H(r, 2)}`;
      const secondsPart = a || o ? `:${H(a, 2)}${o ? `.${H(o, 3)}` : ""}` : "";
      return `${monthPart}${timePart}${secondsPart}Z`;
    }

    return monthPart;
  }

  function H(e, t) {
    return `${e}`.padStart(t, "0");
  }
  
  // Error and RegExp toString methods
  var V = Error.prototype.toString;
  var G = RegExp.prototype.toString;
  
  // Function Y: Escapes special characters in strings
  function Y(e) {
    return e.replace(/[\\`\x00-\x09\x0b-\x19]|\${/g, Z);
  }
  
  // Function Z: Character escape handler
  function Z(e) {
    var t = e.charCodeAt(0);
    switch (t) {
      case 8:
        return "\\b";
      case 9:
        return "\\t";
      case 11:
        return "\\v";
      case 12:
        return "\\f";
      case 13:
        return "\\r";
    }
    return t < 16 ? "\\x0" + t.toString(16) : t < 32 ? "\\x" + t.toString(16) : "\\" + e;
  }
  
  // Function J: Counts regex matches in a string
  function J(e, t) {
    for (var n = 0; t.exec(e); ) ++n;
    return n;
  }
  
  // Function reference and function type objects
  var K = Function.prototype.toString;
  var X = { prefix: "async ƒ" };
  var Q = { prefix: "async ƒ*" };
  var ee = { prefix: "class" };
  var te = { prefix: "ƒ" };
  var ne = { prefix: "ƒ*" };
  
  // Function re: Creates a span element for function representation
  function re(e, t, n) {
    var a = document.createElement("span");
    a.className = "observablehq--function";
    if (n) a.appendChild(r(n));
    
    var o = a.appendChild(document.createElement("span"));
    o.className = "observablehq--keyword";
    o.textContent = e.prefix;
    a.appendChild(document.createTextNode(t));
    return a;
  }
  
  // Get Object prototype toString method
  const { prototype: { toString: ae } } = Object;
  
  // Function oe: Main value rendering function
  // Converts any value to DOM representation with appropriate styling
  function oe(e, t, n, a, i) {
    let s = typeof e;
    
    switch (s) {
      case "boolean":
      case "undefined":
        e += "";
        break;
      case "number":
        e = 0 === e && 1 / e < 0 ? "-0" : e + "";
        break;
      case "bigint":
        e += "n";
        break;
      case "symbol":
        e = o(e);
        break;
      case "function":
        // Handle function rendering
        return (function(e, t) {
          var n, r, a = K.call(e);
          var funcType;
          
          // Determine function type
          switch (e.constructor && e.constructor.name) {
            case "AsyncFunction":
              funcType = X;
              break;
            case "AsyncGeneratorFunction":
              funcType = Q;
              break;
            case "GeneratorFunction":
              funcType = ne;
              break;
            default:
              funcType = /^class\b/.test(a) ? ee : te;
          }
          
          if (funcType === ee) {
            return re(funcType, "", t);
          }
          
          // Try arrow function pattern
          r = /^(?:async\s*)?(\w+)\s*=>/.exec(a);
          if (r) {
            return re(funcType, "(" + r[1] + ")", t);
          }
          
          // Try regular function parameter extraction
          r = /^(?:async\s*)?\(\s*(\w+(?:\s*,\s*\w+)*)?\s*\)/.exec(a);
          if (!r) {
            r = /^(?:async\s*)?function(?:\s*\*)?(?:\s*\w+)?\s*\(\s*(\w+(?:\s*,\s*\w+)*)?\s*\)/.exec(a);
          }
          
          if (r) {
            const params = r[1] ? "(" + r[1].replace(/\s*,\s*/g, ", ") + ")" : "()";
            return re(funcType, params, t);
          }
          
          return re(funcType, "(…)", t);
        })(e, a);
      
      case "string":
        // Handle string rendering
        return (function(e, t, n, a) {
          // If not in inspect mode
          if (false === t) {
            // Choose quote style based on character frequency
            if (J(e, /["\n]/g) <= J(e, /`|\${/g)) {
              const t = document.createElement("span");
              if (a) t.appendChild(r(a));
              const n = t.appendChild(document.createElement("span"));
              n.className = "observablehq--string";
              n.textContent = JSON.stringify(e);
              return t;
            }
            
            // Handle multi-line strings
            const o = e.split("\n");
            
            // Truncate strings longer than 20 lines
            if (o.length > 20 && !n) {
              const n = document.createElement("div");
              if (a) n.appendChild(r(a));
              
              const i = n.appendChild(document.createElement("span"));
              i.className = "observablehq--string";
              i.textContent = "`" + Y(o.slice(0, 20).join("\n"));
              
              const s = n.appendChild(document.createElement("span"));
              const c = o.length - 20;
              s.textContent = `Show ${c} truncated line${c > 1 ? "s" : ""}`;
              s.className = "observablehq--string-expand";
              s.addEventListener("mouseup", (function(r) {
                r.stopPropagation();
                ie(n, oe(e, t, !0, a));
              }));
              
              return n;
            }
            
            // Display full string
            const i = document.createElement("span");
            if (a) i.appendChild(r(a));
            const s = i.appendChild(document.createElement("span"));
            s.className = "observablehq--string" + (n ? " observablehq--expanded" : "");
            s.textContent = "`" + Y(e) + "`";
            return i;
          }
          
          // Truncate very long strings in inspect mode
          const o = document.createElement("span");
          if (a) o.appendChild(r(a));
          const i = o.appendChild(document.createElement("span"));
          i.className = "observablehq--string";
          i.textContent = JSON.stringify(
            e.length > 100 ? `${e.slice(0, 50)}…${e.slice(-49)}` : e
          );
          return o;
        })(e, t, n, a);
      
      default:
        // Handle null
        if (null === e) {
          s = null;
          e = "null";
          break;
        }
        
        // Handle Date objects
        if (e instanceof Date) {
          s = "date";
          e = W(e, "Invalid Date");
          break;
        }
        
        // Handle forbidden values
        if (e === l) {
          s = "forbidden";
          e = "[forbidden]";
          break;
        }
        
        // Handle other object types using toString
        switch (ae.call(e)) {
          case "[object RegExp]":
            s = "regexp";
            e = (function(e) {
              return G.call(e);
            })(e);
            break;
          
          case "[object Error]":
          case "[object DOMException]":
            s = "error";
            e = (function(e) {
              return e.stack || V.call(e);
            })(e);
            break;
          
          default:
            // Delegate to complex object renderer (y or L)
            return (n ? y : L)(e, t, a, i);
        }
    }
    
    // Create final span element with appropriate class and content
    const c = document.createElement("span");
    if (a) c.appendChild(r(a));
    const u = c.appendChild(document.createElement("span"));
    u.className = `observablehq--${s}`;
    u.textContent = e;
    return c;
  }
  
  // Replace child element with inspect class preservation
  function ie(t, n) {
    if (t.classList.contains("observablehq--inspect")) {
      n.classList.add("observablehq--inspect");
    }
    t.parentNode.replaceChild(n, t);
    e(n, "load");
  }
  
  const se = /\s+\(\d+:\d+\)$/m;
  
  class Inspector {
    constructor(e) {
      if (!e) throw new Error("invalid node");
      this._node = e;
      e.classList.add("observablehq");
    }
    
    pending() {
      const {_node: e} = this;
      e.classList.remove("observablehq--error");
      e.classList.add("observablehq--running");
    }
    
    fulfilled(t, n) {
      const {_node: r} = this;
      
      // Check if t is valid DOM element or text node
      if (
        !function(e) {
          return (e instanceof Element || e instanceof Text) && e instanceof e.constructor;
        }(t) ||
        (t.parentNode && t.parentNode !== r)
      ) {
        t = oe(
          t,
          false,
          r.firstChild && r.firstChild.classList && r.firstChild.classList.contains("observablehq--expanded"),
          n
        );
      }
      
      t.classList.add("observablehq--inspect");
      r.classList.remove("observablehq--running", "observablehq--error");
      
      if (r.firstChild !== t) {
        if (r.firstChild) {
          // Remove all children except first
          while (r.lastChild !== r.firstChild) {
            r.removeChild(r.lastChild);
          }
          r.replaceChild(t, r.firstChild);
        } else {
          r.appendChild(t);
        }
      }
      
      e(r, "update");
    }
    
    rejected(t, n) {
      const {_node: a} = this;
      
      a.classList.remove("observablehq--running");
      a.classList.add("observablehq--error");
      
      // Clear all children
      while (a.lastChild) {
        a.removeChild(a.lastChild);
      }
      
      var o = document.createElement("div");
      o.className = "observablehq--inspect";
      
      if (n) {
        o.appendChild(r(n));
      }
      
      o.appendChild(document.createTextNode((t + "").replace(se, "")));
      a.appendChild(o);
      e(a, "error", {error: t});
    }
  }
  
  Inspector.into = function(e) {
    if ("string" == typeof e && null == (e = document.querySelector(e))) {
      throw new Error("container not found");
    }
    return function() {
      return new Inspector(e.appendChild(document.createElement("div")));
    };
  };
  
  var ce = {};
  var le = {};
  
  function ue(e) {
    return new Function(
      "d",
      "return {" + e.map(function(e, t) {
        return JSON.stringify(e) + ": d[" + t + '] || ""';
      }).join(",") + "}"
    );
  }
  
  // Extract unique column names from array of objects
  function fe(e) {
    var t = Object.create(null);
    var n = [];
    e.forEach(function(e) {
      for (var r in e) {
        if (!(r in t)) {
          n.push(t[r] = r);
        }
      }
    });
    return n;
  }
  
  // Zero-pad numbers to specified width
  function de(e, t) {
    var n = e + "";
    var r = n.length;
    return r < t ? new Array(t - r + 1).join(0) + n : n;
  }
  
  // Format Date to ISO 8601 string
  function pe(e) {
    var t;
    var n = e.getUTCHours();
    var r = e.getUTCMinutes();
    var a = e.getUTCSeconds();
    var o = e.getUTCMilliseconds();
    
    if (isNaN(e)) return "Invalid Date";
    
    // Format year
    t = e.getUTCFullYear();
    var year = t < 0 ? "-" + de(-t, 6) : t > 9999 ? "+" + de(t, 6) : de(t, 4);
    
    // Build date string
    var dateStr = year + "-" + de(e.getUTCMonth() + 1, 2) + "-" + de(e.getUTCDate(), 2);
    
    // Add time components if needed
    if (o) {
      dateStr += "T" + de(n, 2) + ":" + de(r, 2) + ":" + de(a, 2) + "." + de(o, 3) + "Z";
    } else if (a) {
      dateStr += "T" + de(n, 2) + ":" + de(r, 2) + ":" + de(a, 2) + "Z";
    } else if (r || n) {
      dateStr += "T" + de(n, 2) + ":" + de(r, 2) + "Z";
    }
    
    return dateStr;
  }
  
  // CSV/TSV parser generator
  function me(e) {
    var t = new RegExp('["' + e + "\n\r]");
    var n = e.charCodeAt(0);
    
    function r(e, t) {
      var r, a = [], o = e.length, i = 0, s = 0, c = o <= 0, l = false;
      
      function u() {
        if (c) return le;
        if (l) return l = false, ce;
        
        var t, r, a = i;
        
        // Handle quoted field
        if (34 === e.charCodeAt(a)) {
          while (i++ < o && 34 !== e.charCodeAt(i) || 34 === e.charCodeAt(++i));
          t = i;
          if (t >= o) {
            c = true;
          } else {
            r = e.charCodeAt(i++);
            if (10 === r) {
              l = true;
            } else if (13 === r) {
              l = true;
              if (10 === e.charCodeAt(i)) ++i;
            }
          }
          return e.slice(a + 1, t - 1).replace(/""/g, '"');
        }
        
        // Handle unquoted field
        while (i < o) {
          r = e.charCodeAt(t = i++);
          if (10 === r) {
            l = true;
          } else if (13 === r) {
            l = true;
            if (10 === e.charCodeAt(i)) ++i;
          } else if (r !== n) {
            continue;
          }
          return e.slice(a, t);
        }
        
        c = true;
        return e.slice(a, o);
      }
      
      // Trim trailing newlines
      if (10 === e.charCodeAt(o - 1)) --o;
      if (13 === e.charCodeAt(o - 1)) --o;
      
      // Parse all rows
      while ((r = u()) !== le) {
        var f = [];
        while (r !== ce && r !== le) {
          f.push(r);
          r = u();
        }
        if (t && null == (f = t(f, s++)) || a.push(f));
      }
      
      return a;
    }
    
    function a(t, n) {
      return t.map(function(t) {
        return n.map(function(e) {
          return i(t[e]);
        }).join(e);
      });
    }
    
    function o(t) {
      return t.map(i).join(e);
    }
    
    function i(e) {
      return null == e ? "" : e instanceof Date ? pe(e) : t.test(e += "") ? '"' + e.replace(/"/g, '""') + '"' : e;
    }
    
    return {
      parse: function(e, t) {
        var n, a;
        var o = r(e, function(e, r) {
          if (n) return n(e, r - 1);
          a = e;
          n = t ? function(e, t) {
            var n = ue(e);
            return function(r, a) {
              return t(n(r), a, e);
            };
          }(e, t) : ue(e);
        });
        o.columns = a || [];
        return o;
      },
      parseRows: r,
      format: function(t, n) {
        if (null == n) n = fe(t);
        return [n.map(i).join(e)].concat(a(t, n)).join("\n");
      },
      formatBody: function(e, t) {
        if (null == t) t = fe(e);
        return a(e, t).join("\n");
      },
      formatRows: function(e) {
        return e.map(o).join("\n");
      },
      formatRow: o,
      formatValue: i
    };
  }
  
  // CSV parser
  var he = me(",");
  var be = he.parse;
  var we = he.parseRows;
  
  // TSV parser
  var ve = me("\t");
  var ye = ve.parse;
  var _e = ve.parseRows;
  
  // Auto-type conversion for parsed data
  function ge(e) {
    for (var t in e) {
      var n, r;
      var a = e[t].trim();
      
      if (a) {
        if ("true" === a) {
          a = true;
        } else if ("false" === a) {
          a = false;
        } else if ("NaN" === a) {
          a = NaN;
        } else if (isNaN(n = +a)) {
          r = a.match(/^([-+]\d{2})?\d{4}(-\d{2}(-\d{2})?)?(T\d{2}:\d{2}(:\d{2}(\.\d{3})?)?(Z|[-+]\d{2}:\d{2})?)?$/);
          if (!r) continue;
          
          // Fix timezone issue
          if (Ee && r[4] && !r[7]) {
            a = a.replace(/-/g, "/").replace(/T/, " ");
          }
          a = new Date(a);
        } else {
          a = n;
        }
      } else {
        a = null;
      }
      
      e[t] = a;
    }
    return e;
  }
  
  const Ee = new Date("2019-01-01T00:00").getHours() || new Date("2019-07-01T00:00").getHours();
  
  // CDN resolver helper
  function Ce(e, t, n) {
    return {
      resolve: (r = n) => `${e}@${t}/${r}`
    };
  }
  
  // CDN library configuration - Observable library URLs
  const Ne = Ce("d3", "7.9.0", "dist/d3.min.js");
  const xe = Ce("@observablehq/inputs", "0.11.0", "dist/inputs.min.js");
  const Te = Ce("@observablehq/plot", "0.6.16", "dist/plot.umd.min.js");
  const Ae = Ce("@observablehq/graphviz", "0.2.1", "dist/graphviz.min.js");
  const je = Ce("@observablehq/highlight.js", "2.0.0", "highlight.min.js");
  const $e = Ce("@observablehq/katex", "0.11.1", "dist/katex.min.js");
  const Se = Ce("lodash", "4.17.21", "lodash.min.js");
  const qe = Ce("htl", "0.3.1", "dist/htl.min.js");
  const Oe = Ce("jszip", "3.10.1", "dist/jszip.min.js");
  const Le = Ce("marked", "0.3.12", "marked.min.js");
  const ke = Ce("sql.js", "1.8.0", "dist/sql-wasm.js");
  const Me = Ce("vega", "5.22.1", "build/vega.min.js");
  const Ie = Ce("vega-lite", "5.6.0", "build/vega-lite.min.js");
  const Pe = Ce("vega-lite-api", "5.0.0", "build/vega-lite-api.min.js");
  const Re = Ce("apache-arrow", "4.0.1", "Arrow.es2015.min.js");
  const Ue = Ce("apache-arrow", "9.0.0", "+esm");
  const De = Ce("apache-arrow", "11.0.0", "+esm");
  const Fe = Ce("arquero", "4.8.8", "dist/arquero.min.js");
  const Be = Ce("topojson-client", "3.1.0", "dist/topojson-client.min.js");
  const ze = Ce("exceljs", "4.3.0", "dist/exceljs.min.js");
  const We = Ce("mermaid", "9.2.2", "dist/mermaid.min.js");
  const He = Ce("leaflet", "1.9.3", "dist/leaflet.js");
  const Ve = Ce("@duckdb/duckdb-wasm", "1.24.0", "+esm");
  
  // Global state for module loading
  const Ge = new Map;
  const Ye = [];
  const Ze = Ye.map;
  const Je = Ye.some;
  const Ke = Ye.hasOwnProperty;
  
  // Regular expressions for parsing module specifiers
  const Xe = /^((?:@[^/@]+\/)?[^/@]+)(?:@([^/]+))?(?:\/(.*))?$/;
  const Qe = /^\d+\.\d+\.\d+(-[\w-.+]+)?$/;
  const et = /(?:\.[^/]*|\/)$/;
  
  // Custom error for require failures
  class RequireError extends Error {
    constructor(e) {
      super(e);
    }
  }
  
  // Parse module specifier into name, version, and path
  function tt(e) {
    const t = Xe.exec(e);
    return t && {
      name: t[1],
      version: t[2],
      path: t[3]
    };
  }
  
  // Create resolver for npm modules from CDN
  function nt(e = "https://cdn.jsdelivr.net/npm/", t = ["unpkg", "jsdelivr", "browser", "main"]) {
    if (!/\/$/.test(e)) {
      throw new Error("origin lacks trailing slash");
    }
    
    // Fetch package.json for module version resolution
    function n(t) {
      const n = `${e}${t.name}${t.version ? `@${t.version}` : ""}/package.json`;
      let r = Ge.get(n);
      if (!r) {
        r = fetch(n).then((e => {
          if (!e.ok) {
            throw new RequireError("unable to load package.json");
          }
          if (e.redirected && !Ge.has(e.url)) {
            Ge.set(e.url, r);
          }
          return e.json();
        }));
        Ge.set(n, r);
      }
      return r;
    }
    
    // Resolve module URL
    return async function(r, a) {
      // Remove CDN prefix if present
      if (r.startsWith(e)) {
        r = r.substring(e.length);
      }
      
      // Check if absolute URL
      if (/^(\w+:)|\/\//i.test(r)) {
        return r;
      }
      
      // Check if relative path
      if (/^[.]{0,2}\//i.test(r)) {
        return new URL(r, null == a ? location : a).href;
      }
      
      // Validate name
      if (!r.length || /^[\s._]/.test(r) || /\s$/.test(r)) {
        throw new RequireError("illegal name");
      }
      
      // Parse module specifier
      const o = tt(r);
      if (!o) {
        return `${e}${r}`;
      }
      
      // Resolve version from parent if not specified
      if (!o.version && null != a && a.startsWith(e)) {
        const t = await n(tt(a.substring(e.length)));
        o.version = t.dependencies && t.dependencies[o.name] || t.peerDependencies && t.peerDependencies[o.name];
      }
      
      // Add .js extension if needed
      if (o.path && !et.test(o.path)) {
        o.path += ".js";
      }
      
      // Return direct path if version is explicit
      if (o.path && o.version && Qe.test(o.version)) {
        return `${e}${o.name}@${o.version}/${o.path}`;
      }
      
      // Fetch package.json to resolve entry point
      const i = await n(o);
      return `${e}${i.name}@${i.version}/${o.path || function(e) {
        for (const n of t) {
          let t = e[n];
          if ("string" == typeof t) {
            if (t.startsWith("./")) {
              t = t.slice(2);
            }
            return et.test(t) ? t : `${t}.js`;
          }
        }
      }(i) || "index.js"}`;
    };
  }
  
  RequireError.prototype.name = RequireError.name;
  
  // Create default requireFrom instance
  var rt = at(nt());
  
  // Create requireFrom wrapper with module caching
  function at(e) {
    const t = new Map;
    const n = a(null);
    
    // Load module script dynamically
    function r(e) {
      if ("string" != typeof e) {
        return e;
      }
      
      let n = t.get(e);
      if (n) {
        return n;
      }
      
      // Create promise for script loading
      n = new Promise(((t, n) => {
        const r = document.createElement("script");
        
        r.onload = () => {
          try {
            t(Ye.pop()(a(e)));
          } catch (e) {
            n(new RequireError("invalid module"));
          }
          r.remove();
        };
        
        r.onerror = () => {
          n(new RequireError("unable to load module"));
          r.remove();
        };
        
        r.async = !0;
        r.src = e;
        window.define = ct;
        document.head.appendChild(r);
      }));
      
      t.set(e, n);
      return n;
    }
    
    // Create require function with base URL
    function a(t) {
      return n => Promise.resolve(e(n, t)).then(r);
    }
    
    // Main require function
    function o(e) {
      return arguments.length > 1 ? Promise.all(Ze.call(arguments, n)).then(ot) : n(e);
    }
    
    // Create aliased require
    o.alias = function(t) {
      return at(((n, r) => n in t && (r = null, "string" != typeof(n = t[n])) ? n : e(n, r)));
    };
    
    o.resolve = e;
    return o;
  }
  
  // Merge multiple module exports
  function ot(e) {
    const t = {};
    
    for (const n of e) {
      for (const e in n) {
        if (Ke.call(n, e)) {
          if (null == n[e]) {
            Object.defineProperty(t, e, {
              get: it(n, e)
            });
          } else {
            t[e] = n[e];
          }
        }
      }
    }
    
    return t;
  }
  
  // Create getter for module property
  function it(e, t) {
    return () => e[t];
  }
  
  // Check if dependency name is "exports" or "module"
  function st(e) {
    return "exports" === (e + "") || "module" === e;
  }
  
  // AMD define function
  function ct(e, t, n) {
    const r = arguments.length;
    
    // Handle different argument patterns
    if (r < 2) {
      n = e;
      t = [];
    } else if (r < 3) {
      n = t;
      t = "string" == typeof e ? [] : e;
    }
    
    // Push module factory to stack
    Ye.push(
      Je.call(t, st) ? 
        // CommonJS-style module
        e => {
          const r = {};
          const a = {
            exports: r
          };
          
          return Promise.all(Ze.call(t, (t => "exports" === (t + "") ? r : "module" === t ? a : e(t)))).then((e => (n.apply(null, e), a.exports)));
        } : 
        // AMD-style module
        e => Promise.all(Ze.call(t, e)).then((e => "function" == typeof n ? n.apply(null, e) : n))
    );
  }
  
  ct.amd = {};
  
  // Observable CDN base URL
  const lt = "https://cdn.observableusercontent.com/npm/";
  
  let ut;
  let ft = rt;
  
  // Initialize SQL.js with proper file location
  async function dt(e) {
    const [t, n] = await Promise.all([
      e(ke.resolve()),
      e.resolve(ke.resolve("dist/"))
    ]);
    
    return t({
      locateFile: e => `${n}${e}`
    });
  }
  
  // SQLiteDatabaseClient - SQLite database interface using SQL.js
  class SQLiteDatabaseClient {
    constructor(e) {
      Object.defineProperties(this, {
        _db: {
          value: e
        }
      });
    }
    
    // Open SQLite database from file or buffer
    static async open(e) {
      const [t, n] = await Promise.all([
        dt(ft),
        Promise.resolve(e).then(mt)
      ]);
      return new SQLiteDatabaseClient(new t.Database(n));
    }
    
    // Execute SQL query and return results as array of objects
    async query(e, t) {
      return await async function(e, t, n) {
        const [r] = await e.exec(t, n);
        if (!r) return [];
        
        const {
          columns: a,
          values: o
        } = r;
        
        const i = o.map((e => 
          Object.fromEntries(e.map(((e, t) => [a[t], e])))
        ));
        
        i.columns = a;
        return i;
      }(this._db, e, t);
    }
    
    // Execute query and return first row or null
    async queryRow(e, t) {
      return (await this.query(e, t))[0] || null;
    }
    
    // Explain query plan
    async explain(e, t) {
      return ht("pre", {
        className: "observablehq--inspect"
      }, [
        bt(
          (await this.query(`EXPLAIN QUERY PLAN ${e}`, t))
            .map((e => e.detail))
            .join("\n")
        )
      ]);
    }
    
    // List all tables in database
    async describeTables({
      schema: e
    } = {}) {
      return this.query(
        `SELECT NULLIF(schema, 'main') AS schema, name FROM pragma_table_list() WHERE type = 'table'${null == e ? "" : " AND schema = ?"} AND name NOT LIKE 'sqlite_%' ORDER BY schema, name`,
        null == e ? [] : [e]
      );
    }
    
    // Describe columns of a table
    async describeColumns({
      schema: e,
      table: t
    } = {}) {
      if (null == t) throw new Error("missing table");
      
      const n = await this.query(
        `SELECT name, type, "notnull" FROM pragma_table_info(?${null == e ? "" : ", ?"}) ORDER BY cid`,
        null == e ? [t] : [t, e]
      );
      
      if (!n.length) throw new Error(`table not found: ${t}`);
      
      return n.map((({
        name: e,
        type: t,
        notnull: n
      }) => ({
        name: e,
        type: pt(t),
        databaseType: t,
        nullable: !n
      })));
    }
    
    // Describe table structure or list all tables
    async describe(e) {
      const t = await (
        void 0 === e ? 
          this.query("SELECT name FROM sqlite_master WHERE type = 'table'") : 
          this.query("SELECT * FROM pragma_table_info(?)", [e])
      );
      
      if (!t.length) throw new Error("Not found");
      
      const {
        columns: n
      } = t;
      
      return ht("table", {
        value: t
      }, [
        ht("thead", [
          ht("tr", n.map((e => ht("th", [bt(e)]))))
        ]),
        ht("tbody", t.map((e => 
          ht("tr", n.map((t => ht("td", [bt(e[t])]))))
        )))
      ]);
    }
    
    // SQL tagged template literal interface
    async sql() {
      return this.query(...this.queryTag.apply(this, arguments));
    }
    
    // Convert tagged template to query + parameters
    queryTag(e, ...t) {
      return [e.join("?"), t];
    }
  }
  
  // Map SQL type names to standardized type constants
  function pt(e) {
    switch (e) {
      case "NULL":
        return "null";
      
      // Integer types
      case "INT":
      case "INTEGER":
      case "TINYINT":
      case "SMALLINT":
      case "MEDIUMINT":
      case "BIGINT":
      case "UNSIGNED BIG INT":
      case "INT2":
      case "INT8":
        return "integer";
      
      // String/text types
      case "TEXT":
      case "CLOB":
      case "DATE":
      case "DATETIME":
        return "string";
      
      // Number types
      case "REAL":
      case "DOUBLE":
      case "DOUBLE PRECISION":
      case "FLOAT":
      case "NUMERIC":
        return "number";
      
      // Binary types
      case "BLOB":
        return "buffer";
      
      // Check for character/decimal types using regex
      default:
        return /^(?:(?:(?:VARYING|NATIVE) )?CHARACTER|(?:N|VAR|NVAR)CHAR)\(/.test(e) ?
          "string" :
          /^(?:DECIMAL|NUMERIC)\(/.test(e) ?
          "number" :
          "other";
    }
  }
  
  // Convert various input formats to Uint8Array
  function mt(e) {
    // If string, fetch it and process recursively
    if ("string" == typeof e) {
      return fetch(e).then(mt);
    }
    
    // If Response or Blob, convert to ArrayBuffer then recursively
    if (e instanceof Response || e instanceof Blob) {
      return e.arrayBuffer().then(mt);
    }
    
    // If ArrayBuffer, convert to Uint8Array
    if (e instanceof ArrayBuffer) {
      return new Uint8Array(e);
    }
    
    // Otherwise return as-is
    return e;
  }

  // ht: Create a DOM element with optional attributes and children
  function ht(e, t, n) {
    // Handle 2-argument case: ht(tagName, children)
    if (2 === arguments.length) {
      n = t;
      t = void 0;
    }
    
    const r = document.createElement(e);
    
    // Set attributes if provided
    if (void 0 !== t) {
      for (const e in t) {
        r[e] = t[e];
      }
    }
    
    // Append children if provided
    if (void 0 !== n) {
      for (const e of n) {
        r.appendChild(e);
      }
    }
    
    return r;
  }

  // bt: Create a text node
  function bt(e) {
    return document.createTextNode(e);
  }

  // wt: Numeric comparison utility
  // Returns: -1 if e < t, 0 if equal, 1 if e > t, NaN if either is null
  function wt(e, t) {
    if (null == e || null == t) return NaN;
    return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
  }

  // vt: Find extremum (max/min) value using comparator
  function vt(e, t = wt) {
    let n, r = !1;
    
    if (1 === t.length) {
      // Single-argument comparator
      let a;
      for (const o of e) {
        const e = t(o);
        if (r ? wt(e, a) > 0 : 0 === wt(e, e)) {
          n = o;
          a = e;
          r = !0;
        }
      }
    } else {
      // Two-argument comparator
      for (const a of e) {
        if (r ? t(a, n) > 0 : 0 === t(a, a)) {
          n = a;
          r = !0;
        }
      }
    }
    
    return n;
  }

  // yt: Check if value is an Arrow table (has toArrowBuffer method)
  function yt(e) {
    return e && "function" == typeof e.toArrowBuffer;
  }

  // _t: Check if value is an Arrow table (has schema and methods)
  function _t(e) {
    return (
      e &&
      "function" == typeof e.getChild &&
      "function" == typeof e.toArray &&
      e.schema &&
      Array.isArray(e.schema.fields)
    );
  }

  // gt: Convert Arrow field metadata to schema object
  function gt(e) {
    return {
      name: e.name,
      type: Et(e.type),
      nullable: e.nullable,
      databaseType: String(e.type)
    };
  }

  // Et: Map Arrow typeId to standardized type string
  function Et(e) {
    switch (e.typeId) {
      case 2:
        return "integer";
      case 3:
      case 7:
        return "number";
      case 4:
      case 15:
        return "buffer";
      case 5:
        return "string";
      case 6:
        return "boolean";
      case 8:
      case 9:
      case 10:
        return "date";
      case 12:
      case 16:
        return "array";
      case 13:
      case 14:
        return "object";
      default:
        return "other";
    }
  }

  // Ct: Async loader for SQL.js with CDN resolution
  async function Ct() {
    return await import(`${lt}${De.resolve()}`);
  }

  // Set SQLiteDatabaseClient dialect property
  Object.defineProperty(SQLiteDatabaseClient.prototype, "dialect", {
    value: "sqlite"
  });

  // DuckDBClient: Complete DuckDB database interface
  class DuckDBClient {
    constructor(e) {
      Object.defineProperties(this, {
        _db: { value: e }
      });
    }

    // Query with stream result set
    async queryStream(e, t) {
      const n = await this._db.connect();
      let r, a;
      
      try {
        // Prepare and execute query with parameters if provided
        if (t?.length > 0) {
          const a = await n.prepare(e);
          r = await a.send(...t);
        } else {
          r = await n.send(e);
        }
        
        // Get first batch to verify results
        if ((a = await r.next()), a.done) {
          throw new Error("missing first batch");
        }
      } catch (e) {
        await n.close();
        throw e;
      }

      return {
        schema: (() => {
          const o = a.value;
          return o.schema.fields.map(gt);
        })(),
        async* readRows() {
          try {
            for (; !a.done; ) {
              yield a.value.toArray();
              a = await r.next();
            }
          } finally {
            await n.close();
          }
        }
      };
    }

    // Execute query and return all rows
    async query(e, t) {
      const n = await this.queryStream(e, t);
      const r = [];
      
      for await (const e of n.readRows()) {
        for (const t of e) {
          r.push(t);
        }
      }
      
      r.schema = n.schema;
      return r;
    }

    // Execute query and return first row only
    async queryRow(e, t) {
      const n = (await this.queryStream(e, t)).readRows();
      
      try {
        const { done: e, value: t } = await n.next();
        return e || !t.length ? null : t[0];
      } finally {
        await n.return();
      }
    }

    // Tagged template literal for SQL queries
    async sql(e, ...t) {
      return await this.query(e.join("?"), t);
    }

    // Convert tagged template to query + parameters
    queryTag(e, ...t) {
      return [e.join("?"), t];
    }

    // Escape identifier for SQL
    escape(e) {
      return `"${e}"`;
    }

    // List all tables in database
    async describeTables() {
      return (await this.query("SHOW TABLES")).map(({ name: e }) => ({
        name: e
      }));
    }

    // Describe columns of a table
    async describeColumns({ table: e } = {}) {
      return (await this.query(`DESCRIBE ${this.escape(e)}`)).map(
        ({ column_name: e, column_type: t, null: n }) => ({
          name: e,
          type: At(t),
          nullable: "NO" !== n,
          databaseType: t
        })
      );
    }

    // Factory method to create DuckDBClient with data sources
    static async of(e = {}, t = {}) {
      // Initialize DuckDB with async worker
      const n = await (async function() {
        if (void 0 === ut) {
          ut = async function() {
            const e = await import(`${lt}${Ve.resolve()}`);
            const t = await e.selectBundle({
              mvp: {
                mainModule: `${lt}${Ve.resolve("dist/duckdb-mvp.wasm")}`,
                mainWorker: `${lt}${Ve.resolve("dist/duckdb-browser-mvp.worker.js")}`
              },
              eh: {
                mainModule: `${lt}${Ve.resolve("dist/duckdb-eh.wasm")}`,
                mainWorker: `${lt}${Ve.resolve("dist/duckdb-browser-eh.worker.js")}`
              }
            });
            const n = new e.ConsoleLogger();
            return { module: e, bundle: t, logger: n };
          }();
        }
        
        const { module: e, bundle: t, logger: n } = await ut;
        const r = await e.createWorker(t.mainWorker);
        const a = new e.AsyncDuckDB(n, r);
        await a.instantiate(t.mainModule);
        return a;
      })();

      // Configure timestamp and BigInt conversion options
      if (void 0 === t.query?.castTimestampToDate) {
        t = { ...t, query: { ...t.query, castTimestampToDate: !0 } };
      }
      if (void 0 === t.query?.castBigIntToDouble) {
        t = { ...t, query: { ...t.query, castBigIntToDouble: !0 } };
      }

      // Open database and load data sources
      await n.open(t);
      
      await Promise.all(
        Object.entries(e).map(async ([e, t]) => {
          if (t instanceof FileAttachment) {
            await Nt(n, e, t);
          } else if (_t(t)) {
            await xt(n, e, t);
          } else if (Array.isArray(t)) {
            await Tt(n, e, t);
          } else if (yt(t)) {
            await (async function(e, t, n) {
              const r = (await Ct()).tableFromIPC(n.toArrowBuffer());
              return await xt(e, t, r);
            })(n, e, t);
          } else if ("data" in t) {
            const { data: r, ...a } = t;
            if (_t(r)) {
              await xt(n, e, r, a);
            } else {
              await Tt(n, e, r, a);
            }
          } else {
            if (!("file" in t)) {
              throw new Error(`invalid source: ${t}`);
            }
            const { file: r, ...a } = t;
            await Nt(n, e, r, a);
          }
        })
      );

      return new DuckDBClient(n);
    }
  }

  // Nt: Register file with DuckDB and insert data
  async function Nt(e, t, n, r) {
    const a = await n.url();
    
    // Register file as blob or URL
    if (a.startsWith("blob:")) {
      const t = await n.arrayBuffer();
      await e.registerFileBuffer(n.name, new Uint8Array(t));
    } else {
      await e.registerFileURL(n.name, new URL(a, location).href, 4);
    }

    const o = await e.connect();
    
    try {
      switch (n.mimeType) {
        case "text/csv":
        case "text/tab-separated-values":
          return await o
            .insertCSVFromPath(n.name, { name: t, schema: "main", ...r })
            .catch(async (e) => {
              if (e.toString().includes("Could not convert")) {
                return await (async function(e, t, n) {
                  const r = await e.prepare(
                    `CREATE TABLE '${n}' AS SELECT * FROM read_csv_auto(?, ALL_VARCHAR=TRUE)`
                  );
                  return await r.send(t.name);
                })(o, n, t);
              }
              throw e;
            });
        
        case "application/json":
          return await o.insertJSONFromPath(n.name, {
            name: t,
            schema: "main",
            ...r
          });
        
        default:
          if (/\.arrow$/i.test(n.name)) {
            const e = new Uint8Array(await n.arrayBuffer());
            return await o.insertArrowFromIPCStream(e, {
              name: t,
              schema: "main",
              ...r
            });
          }
          
          if (/\.parquet$/i.test(n.name)) {
            return await o.query(
              `CREATE VIEW '${t}' AS SELECT * FROM parquet_scan('${n.name}')`
            );
          }
          
          throw new Error(`unknown file type: ${n.mimeType}`);
      }
    } finally {
      await o.close();
    }
  }

  // xt: Insert Arrow table into database
  async function xt(e, t, n, r) {
    const a = await e.connect();
    
    try {
      await a.insertArrowTable(n, {
        name: t,
        schema: "main",
        ...r
      });
    } finally {
      await a.close();
    }
  }

  // Tt: Convert JSON to Arrow table and insert
  async function Tt(e, t, n, r) {
    const a = (await Ct()).tableFromJSON(n);
    return await xt(e, t, a, r);
  }

  // At: Map DuckDB type names to standardized types
  function At(e) {
    switch (e) {
      case "BIGINT":
      case "HUGEINT":
      case "UBIGINT":
        return "bigint";
      case "DOUBLE":
      case "REAL":
      case "FLOAT":
        return "number";
      case "INTEGER":
      case "SMALLINT":
      case "TINYINT":
      case "USMALLINT":
      case "UINTEGER":
      case "UTINYINT":
        return "integer";
      case "BOOLEAN":
        return "boolean";
      case "DATE":
      case "TIMESTAMP":
      case "TIMESTAMP WITH TIME ZONE":
        return "date";
      case "VARCHAR":
      case "UUID":
        return "string";
      default:
        return /^DECIMAL\(/.test(e) ? "integer" : "other";
    }
  }

  // Set DuckDBClient dialect property
  Object.defineProperty(DuckDBClient.prototype, "dialect", {
    value: "duckdb"
  });

  // jt: Check if value is a valid table/array-like data source
  function jt(e) {
    if (Array.isArray(e)) {
      return (
        $t(e.schema) ||
        St(e.columns) ||
        // Check if array contains objects with consistent types
        (function(e) {
          const t = Math.min(20, e.length);
          for (let n = 0; n < t; ++n) {
            const t = e[n];
            if (null === t || "object" != typeof t) return !1;
          }
          return (
            t > 0 &&
            // Check if first object has properties
            (function(e) {
              for (const t in e) return !0;
              return !1;
            })(e[0])
          );
        })(e) ||
        Lt(e) ||
        kt(e)
      );
    }
    return Mt(e);
  }

  // $t: Check if value is array of schema objects
  function $t(e) {
    return Array.isArray(e) && e.every(qt);
  }

  // St: Check if value is array of strings
  function St(e) {
    return Array.isArray(e) && e.every((e) => "string" == typeof e);
  }

  // qt: Check if value is valid schema object (has name and type)
  function qt(e) {
    return e && "string" == typeof e.name && "string" == typeof e.type;
  }

  // Ot: Check if value is primitive array or date array
  function Ot(e) {
    return Mt(e) || Lt(e) || kt(e);
  }

  // Lt: Check if array contains values of consistent type
  function Lt(e) {
    const t = Math.min(20, e.length);
    if (!(t > 0)) return !1;
    
    let n, r = !1;
    
    for (let a = 0; a < t; ++a) {
      const t = e[a];
      if (null == t) continue;
      
      const o = typeof t;
      
      if (void 0 === n) {
        switch (o) {
          case "number":
          case "boolean":
          case "string":
          case "bigint":
            n = o;
            break;
          default:
            return !1;
        }
      } else if (o !== n) {
        return !1;
      }
      
      r = !0;
    }
    
    return r;
  }

  // kt: Check if array contains Date objects
  function kt(e) {
    const t = Math.min(20, e.length);
    if (!(t > 0)) return !1;
    
    let n = !1;
    
    for (let r = 0; r < t; ++r) {
      const t = e[r];
      if (null != t) {
        if (!(t instanceof Date)) return !1;
        n = !0;
      }
    }
    
    return n;
  }

  // Mt: Check if value is typed array
  function Mt(e) {
    return (
      e instanceof Int8Array ||
      e instanceof Int16Array ||
      e instanceof Int32Array ||
      e instanceof Uint8Array ||
      e instanceof Uint8ClampedArray ||
      e instanceof Uint16Array ||
      e instanceof Uint32Array ||
      e instanceof Float32Array ||
      e instanceof Float64Array
    );
  }

// Query and table handling interface
const It = Object.assign(
  async (e, t, n, r) => {
    // First, resolve the data source
    e = await Rt(await e, r);
    
    // Check if source is a valid query interface
    const sourceHasQuery = e && (
      typeof e.sql === "function" ||
      (typeof e.queryTag === "function" &&
        (typeof e.query === "function" ||
         typeof e.queryStream === "function"))
    );
    
    // Check if it's not a table query and doesn't have describeColumns
    const isNotTableOrHasDescribeColumns =
      t !== "table" || typeof e.describeColumns === "function";
    
    if (sourceHasQuery && isNotTableOrHasDescribeColumns && e !== It) {
      // Build and execute SQL query
      return Ft(
        e,
        // SQL query builder function
        function buildQuery(querySpec, client) {
          const escapeIdentifier =
            typeof client.escape === "function"
              ? client.escape
              : (id) => id;
          
          const { select: selectionSpec, from: fromSpec, filter: filters, sort: sortSpecs, slice: sliceSpec } = querySpec;
          
          // Validate required fields
          if (!fromSpec.table) {
            throw new Error("missing from table");
          }
          if (selectionSpec.columns && selectionSpec.columns.length === 0) {
            throw new Error("at least one column must be selected");
          }
          
          // Build column name mapping
          const columnNames = new Map(
            querySpec.names?.map(({ column, name }) => [column, name])
          );
          
          // Initialize SQL query array
          const sqlParts = [
            [
              `SELECT ${
                selectionSpec.columns
                  ? selectionSpec.columns
                      .map((col) => {
                        const renamed = columnNames.get(col);
                        return renamed
                          ? `${escapeIdentifier(col)} AS ${escapeIdentifier(renamed)}`
                          : escapeIdentifier(col);
                      })
                      .join(", ")
                  : "*"
              } FROM ${buildTableName(fromSpec.table, escapeIdentifier)}`
            ]
          ];
          
          // Add WHERE clauses for filters
          for (let i = 0; i < filters.length; ++i) {
            appendSQL(i ? "\nAND " : "\nWHERE ", sqlParts);
            addFilterCondition(filters[i], sqlParts, escapeIdentifier);
          }
          
          // Add ORDER BY clauses
          for (let i = 0; i < sortSpecs.length; ++i) {
            appendSQL(i ? ", " : "\nORDER BY ", sqlParts);
            addOrderBy(sortSpecs[i], sqlParts, escapeIdentifier);
          }
          
          // Handle LIMIT/OFFSET based on SQL dialect
          if (client.dialect === "mssql" || client.dialect === "oracle") {
            // MSSQL/Oracle use OFFSET...FETCH syntax
            if (sliceSpec.to !== null || sliceSpec.from !== null) {
              if (!sortSpecs.length) {
                if (!selectionSpec.columns) {
                  throw new Error(
                    "at least one column must be explicitly specified. Received '*'."
                  );
                }
                appendSQL("\nORDER BY ", sqlParts);
                addOrderBy({ column: selectionSpec.columns[0], direction: "ASC" }, sqlParts, escapeIdentifier);
              }
              appendSQL(`\nOFFSET ${sliceSpec.from || 0} ROWS`, sqlParts);
              appendSQL(
                `\nFETCH NEXT ${
                  sliceSpec.to !== null ? sliceSpec.to - (sliceSpec.from || 0) : 1e9
                } ROWS ONLY`,
                sqlParts
              );
            }
          } else {
            // Standard LIMIT/OFFSET syntax
            if (!(sliceSpec.to === null && sliceSpec.from === null)) {
              appendSQL(
                "\nLIMIT " +
                  (sliceSpec.to !== null ? sliceSpec.to - (sliceSpec.from || 0) : 1e9),
                sqlParts
              );
            }
            if (sliceSpec.from !== null) {
              appendSQL(` OFFSET ${sliceSpec.from}`, sqlParts);
            }
          }
          
          return sqlParts;
        },
        n
      );
    }
    
    // If data source is array-like, use JavaScript processing
    if (jt(e)) {
      return processArrayData(e, t);
    }
    
    // No valid data source found
    if (!e) throw new Error("missing data source");
    throw new Error("invalid data source");
    
    // Array data processing function
    function processArrayData(data, options) {
      const errorMap = new Map();
      const originalData = data;
      const normalized = un(data, options);
      data = normalized.source;
      let schema = normalized.schema;
      
      // Process derived columns if specified
      if (options.derive) {
        const derived = [];
        options.derive.map(({ name: colName, value: deriveFn }) => {
          const errors = [];
          fn(data, options).map((row, idx) => {
            let result;
            try {
              result = deriveFn(row);
            } catch (err) {
              errors.push({ index: idx, error: err });
              result = void 0;
            }
            if (derived[idx]) {
              derived[idx] = { ...derived[idx], [colName]: result };
            } else {
              derived.push({ [colName]: result });
            }
          });
          if (errors.length) {
            errorMap.set(colName, errors);
          }
        });
        
        const derivedNormalized = un(derived, options);
        data = data.map((row, idx) => ({ ...row, ...derivedNormalized.source[idx] }));
        schema = [...schema, ...derivedNormalized.schema];
      }
      
      // Apply filter operations
      for (const { type: filterType, operands: operandList } of options.filter) {
        const [{ value: filterCol }] = operandList;
        const filterArgs = operandList.slice(1).map(({ value }) => value);
        
        switch (filterType) {
          case "v": {
            // Value is (not) null
            const [checkType] = filterArgs;
            const typeChecker = sn(checkType);
            data = data.filter((row) => typeChecker(row[filterCol]));
            break;
          }
          case "nv": {
            // Value is not a type
            const [checkType] = filterArgs;
            const typeChecker = sn(checkType);
            data = data.filter((row) => !typeChecker(row[filterCol]));
            break;
          }
          case "eq": {
            // Equality check
            const [matchValue] = filterArgs;
            if (matchValue instanceof Date) {
              const matchTime = +matchValue;
              data = data.filter((row) => +row[filterCol] === matchTime);
            } else {
              data = data.filter((row) => row[filterCol] === matchValue);
            }
            break;
          }
          case "ne": {
            // Not equal
            const [unmatchValue] = filterArgs;
            data = data.filter((row) => row[filterCol] !== unmatchValue);
            break;
          }
          case "c": {
            // Contains substring
            const [substring] = filterArgs;
            data = data.filter(
              (row) => typeof row[filterCol] === "string" && row[filterCol].includes(substring)
            );
            break;
          }
          case "nc": {
            // Not contains substring
            const [substring] = filterArgs;
            data = data.filter(
              (row) =>
                typeof row[filterCol] === "string" && !row[filterCol].includes(substring)
            );
            break;
          }
          case "in": {
            // Value in set
            const matchSet = new Set(filterArgs);
            data = data.filter((row) => matchSet.has(row[filterCol]));
            break;
          }
          case "nin": {
            // Value not in set
            const matchSet = new Set(filterArgs);
            data = data.filter((row) => !matchSet.has(row[filterCol]));
            break;
          }
          case "n":
            // Is null
            data = data.filter((row) => row[filterCol] == null);
            break;
          case "nn":
            // Is not null
            data = data.filter((row) => row[filterCol] != null);
            break;
          case "lt": {
            // Less than
            const [threshold] = filterArgs;
            data = data.filter((row) => row[filterCol] < threshold);
            break;
          }
          case "lte": {
            // Less than or equal
            const [threshold] = filterArgs;
            data = data.filter((row) => row[filterCol] <= threshold);
            break;
          }
          case "gt": {
            // Greater than
            const [threshold] = filterArgs;
            data = data.filter((row) => row[filterCol] > threshold);
            break;
          }
          case "gte": {
            // Greater than or equal
            const [threshold] = filterArgs;
            data = data.filter((row) => row[filterCol] >= threshold);
            break;
          }
          default:
            throw new Error(`unknown filter type: ${filterType}`);
        }
      }
      
      // Apply sorting
      for (const { column: sortCol, direction: sortDir } of reverseArray(options.sort)) {
        const compareFn = sortDir === "desc" ? Zt : Yt;
        
        // Clone array if it was modified
        if (data === originalData) {
          data = data.slice();
        }
        
        data.sort((a, b) => compareFn(a[sortCol], b[sortCol]));
      }
      
      // Helper function to reverse array
      function reverseArray(arr) {
        if (typeof arr[Symbol.iterator] !== "function") {
          throw new TypeError("values is not iterable");
        }
        return Array.from(arr).reverse();
      }
      
      // Apply slicing
      let { from: sliceFrom, to: sliceTo } = options.slice;
      sliceFrom = sliceFrom == null ? 0 : Math.max(0, sliceFrom);
      sliceTo = sliceTo == null ? Infinity : Math.max(0, sliceTo);
      
      if (sliceFrom > 0 || sliceTo < Infinity) {
        data = data.slice(Math.max(0, sliceFrom), Math.max(0, sliceTo));
      }
      
      // Preserve full schema for reference
      let fullSchema = schema.slice();
      
      // Apply column selection
      if (options.select.columns) {
        if (schema) {
          const schemaMap = new Map(schema.map((col) => [col.name, col]));
          schema = options.select.columns.map((colName) => schemaMap.get(colName));
        }
        data = data.map((row) =>
          Object.fromEntries(
            options.select.columns.map((colName) => [colName, row[colName]])
          )
        );
      }
      
      // Apply column renaming
      if (options.names) {
        const nameMap = new Map(options.names.map((n) => [n.column, n]));
        
        if (schema) {
          schema = schema.map((col) => {
            const newName = nameMap.get(col.name);
            return { ...col, ...(newName ? { name: newName.name } : null) };
          });
        }
        
        if (fullSchema) {
          fullSchema = fullSchema.map((col) => {
            const newName = nameMap.get(col.name);
            return { ...col, ...(newName ? { name: newName.name } : null) };
          });
        }
        
        data = fn(data, options);
      }
      
      // Attach schema to result if modified
      if (data !== originalData && schema) {
        data.schema = schema;
      }
      
      // Attach full schema and error map
      data.fullSchema = fullSchema;
      data.errors = errorMap;
      
      return data;
    }
  },
  
  // SQL interface method
  {
    sql: (e, t, n) => async function() {
      return Ft(await Ut(await e, n), arguments, t);
    }
  }
);

// Data source caching factory
function Pt(e) {
  const cache = new WeakMap();
  
  return (source, options) => {
    // Validate input is an object
    if (!source || typeof source !== "object") {
      throw new Error("invalid data source");
    }
    
    // Check cache for existing result
    let cached = cache.get(source);
    
    // Recalculate if not cached or if array length changed
    const isArrayWithLengthChange =
      jt(source) && source.length !== cached?._numRows;
    
    if (!cached || isArrayWithLengthChange) {
      // Process source and cache with row count
      cached = e(source, options);
      cached._numRows = source.length;
      cache.set(source, cached);
    }
    
    return cached;
  };
}

// Query resolution for FileAttachment sources
const Rt = Pt(
  async (source, options) => {
    // Handle FileAttachment with specific MIME type support
    if (source instanceof FileAttachment) {
      switch (source.mimeType) {
        case "text/csv":
          return source.csv();
        case "text/tab-separated-values":
          return source.tsv();
        case "application/json":
          return source.json();
        case "application/x-sqlite3":
          return source.sqlite();
      }
      
      // Check for Arrow or Parquet by file extension
      if (/\.(arrow|parquet)$/i.test(source.name)) {
        return Dt(source, options);
      }
      
      // Unsupported file type
      throw new Error(`unsupported file type: ${source.mimeType}`);
    }
    
    // Handle Arrow tables or database sources
    if (_t(source) || yt(source)) {
      return Dt(source, options);
    }
    
    // Handle primitive arrays by wrapping values
    if (jt(source) && Ot(source)) {
      return Array.from(source, (value) => ({ value }));
    }
    
    return source;
  }
);

// Table resolution for SQL query execution
const Ut = Pt(
  async (source, options) => {
    // Handle FileAttachment with SQL query support
    if (source instanceof FileAttachment) {
      switch (source.mimeType) {
        case "text/csv":
        case "text/tab-separated-values":
        case "application/json":
          return Dt(source, options);
        case "application/x-sqlite3":
          return source.sqlite();
      }
      
      // Check for Arrow or Parquet by file extension
      if (/\.(arrow|parquet)$/i.test(source.name)) {
        return Dt(source, options);
      }
      
      // Unsupported file type
      throw new Error(`unsupported file type: ${source.mimeType}`);
    }
    
    // Convert JavaScript array to Arrow table then to DuckDB
    if (jt(source)) {
      // Helper function to convert array to Arrow table
      const arrowTable = await (async (data, name) => {
        const sql = await Ct();
        return Ot(data)
          ? sql.tableFromArrays({ [name]: data })
          : sql.tableFromJSON(data);
      })(source, options);
      
      return Dt(arrowTable, options);
    }
    
    // Handle Arrow tables or database sources
    if (_t(source) || yt(source)) {
      return Dt(source, options);
    }
    
    return source;
  }
);

// Create DuckDB client from data source
function Dt(
  source,
  tableName = (source instanceof FileAttachment
    ? ((file) => {
        return file.name
          .replace(/@\d+(?=\.|$)/, "")  // Remove timestamp suffix
          .replace(/\.\w+$/, "");        // Remove file extension
      })(source)
    : "__table")
) {
  return DuckDBClient.of({ [tableName]: source });
}

// Execute query using appropriate interface
async function Ft(source, args, invalidation) {
  if (!source) {
    throw new Error("missing data source");
  }
  
  // If source has queryTag interface (SQL query support)
  if (typeof source.queryTag === "function") {
    const abortController = new AbortController();
    const options = { signal: abortController.signal };
    
    // Abort query on invalidation
    if (invalidation) {
      invalidation.then(() => abortController.abort("invalidated"));
    }
    
    // If source supports streaming results
    if (typeof source.queryStream === "function") {
      return (async function* streamQuery(queryPromise) {
        let lastYieldTime = performance.now();
        const result = await queryPromise;
        const buffer = [];
        
        buffer.done = false;
        buffer.error = null;
        buffer.schema = result.schema;
        
        try {
          // Read rows from query result
          for await (const rowBatch of result.readRows()) {
            const now = performance.now();
            // Yield buffer if more than 150ms elapsed and buffer has rows
            if (now - lastYieldTime > 150 && buffer.length > 0) {
              yield buffer;
              lastYieldTime = performance.now();
            }
            
            // Add rows from batch to buffer
            for (const row of rowBatch) {
              buffer.push(row);
            }
          }
          
          // Yield remaining rows
          buffer.done = true;
          yield buffer;
        } catch (error) {
          buffer.error = error;
          yield buffer;
        }
      })(source.queryStream(...source.queryTag.apply(source, args), options));
    }
    
    // If source supports direct query execution
    if (typeof source.query === "function") {
      return source.query(...source.queryTag.apply(source, args), options);
    }
  }
  
  // If source has sql method
  if (typeof source.sql === "function") {
    return source.sql.apply(source, args);
  }
  
  // No valid query interface found
  throw new Error("source does not implement query, queryStream, or sql");
}

// Build qualified table name with database and schema
function Bt(tableName, escape) {
  // Handle complex table reference object
  if (typeof tableName === "object") {
    let qualifiedName = "";
    
    // Add database qualifier if provided
    if (tableName.database != null) {
      qualifiedName += escape(tableName.database) + ".";
    }
    
    // Add schema qualifier if provided
    if (tableName.schema != null) {
      qualifiedName += escape(tableName.schema) + ".";
    }
    
    // Add table name
    qualifiedName += escape(tableName.table);
    
    return qualifiedName;
  }
  
  // Simple string table name
  return escape(tableName);
}

// Append SQL fragment to query parts
function zt(fragment, sqlParts) {
  const currentPart = sqlParts[0];
  currentPart[currentPart.length - 1] += fragment;
}

// Add ORDER BY column with direction
function Wt({ column, direction }, sqlParts, escape) {
  zt(`${escape(column)} ${direction.toUpperCase()}`, sqlParts);
}

// Build WHERE condition for filter
function Ht({ type, operands }, sqlParts, escape) {
  // Validate operands exist
  if (operands.length < 1) {
    throw new Error("Invalid operand length");
  }
  
  // Handle single operand or type checks
  if (operands.length === 1 || type === "v" || type === "nv") {
    Vt(operands[0], sqlParts, escape);
    
    switch (type) {
      case "n":
      case "nv":
        // IS NULL operator
        return void zt(" IS NULL", sqlParts);
      case "nn":
      case "v":
        // IS NOT NULL operator
        return void zt(" IS NOT NULL", sqlParts);
      default:
        throw new Error("Invalid filter operation");
    }
  }
  
  // Handle multi-value operations (IN, NOT IN) or string operations
  if (operands.length !== 2 || ["in", "nin"].includes(type)) {
    let renameValue;
    
    Vt(operands[0], sqlParts, escape);
    
    switch (type) {
      case "in":
        zt(" IN (", sqlParts);
        break;
      case "nin":
        zt(" NOT IN (", sqlParts);
        break;
      default:
        throw new Error("Invalid filter operation");
    }
    
    // Add remaining operand values
    (function addOperandValues(values, parts) {
      let isFirst = true;
      for (const operand of values) {
        if (isFirst) {
          isFirst = false;
        } else {
          zt(",", parts);
        }
        
        parts.push(operand.value);
        parts[0].push("");
      }
    })(operands.slice(1), sqlParts);
    
    zt(")", sqlParts);
  } else {
    // Handle binary comparisons (LIKE, comparison operators)
    if (["c", "nc"].includes(type)) {
      Vt(operands[0], sqlParts, escape);
      
      switch (type) {
        case "c":
          zt(" LIKE ", sqlParts);
          break;
        case "nc":
          zt(" NOT LIKE ", sqlParts);
      }
      
      // Add wildcard pattern
      return void Vt(
        (renameValue = operands[1], {
          ...renameValue,
          value: `%${renameValue.value}%`
        }),
        sqlParts,
        escape
      );
    }
    
    // Standard comparison operators
    Vt(operands[0], sqlParts, escape);
    
    switch (type) {
      case "eq":
        zt(" = ", sqlParts);
        break;
      case "ne":
        zt(" <> ", sqlParts);
        break;
      case "gt":
        zt(" > ", sqlParts);
        break;
      case "lt":
        zt(" < ", sqlParts);
        break;
      case "gte":
        zt(" >= ", sqlParts);
        break;
      case "lte":
        zt(" <= ", sqlParts);
        break;
      default:
        throw new Error("Invalid filter operation");
    }
    
    Vt(operands[1], sqlParts, escape);
  }
}

// Add operand value or column reference to SQL
function Vt(operand, sqlParts, escape) {
  if (operand.type === "column") {
    // Column reference - escape identifier
    zt(escape(operand.value), sqlParts);
  } else {
    // Literal value - add as parameter
    sqlParts.push(operand.value);
    sqlParts[0].push("");
  }
}

// Handle NaN values in comparisons
function Gt(a, b) {
  // Returns: -1 if a is NaN, 1 if b is NaN, 0 if both valid
  return (a == null || !(a >= a)) - (b == null || !(b >= b));
}

// Compare values with NaN handling (ascending)
function Yt(a, b) {
  const nanComparison = Gt(a, b);
  return nanComparison || (a < b ? -1 : a > b ? 1 : 0);
}

// Compare values with NaN handling (descending)
function Zt(a, b) {
  const nanComparison = Gt(a, b);
  return nanComparison || (a > b ? -1 : a < b ? 1 : 0);
}

// Type checking predicates
const Jt = (value) => typeof value === "number" && !Number.isNaN(value);
const Kt = (value) => Number.isInteger(value) && !Number.isNaN(value);
const Xt = (value) => typeof value === "string";
const Qt = (value) => typeof value === "boolean";
const en = (value) => typeof value === "bigint";
const tn = (value) => value instanceof Date && !isNaN(value);
const nn = (value) => value instanceof ArrayBuffer;
const rn = (value) => Array.isArray(value);
const an = (value) => typeof value === "object" && value !== null;
const on = (value) => value != null;

// Get type checking function by type name
function sn(typeName) {
  switch (typeName) {
    case "string":
      return Xt;
    case "bigint":
      return en;
    case "boolean":
      return Qt;
    case "number":
      return Jt;
    case "integer":
      return Kt;
    case "date":
      return tn;
    case "buffer":
      return nn;
    case "array":
      return rn;
    case "object":
      return an;
    default:
      return on;
  }
}

// ISO date/time format regex
const cn = /^(([-+]\d{2})?\d{4}(-\d{2}(-\d{2}))|(\d{1,2})\/(\d{1,2})\/(\d{2,4}))([T ]\d{2}:\d{2}(:\d{2}(\.\d{3})?)?(Z|[-+]\d{2}:\d{2})?)?$/;

// Coerce value to specified type
function ln(value, targetType) {
  switch (targetType) {
    case "string":
      // Convert to string or keep null
      return typeof value === "string" || value == null ? value : String(value);
    
    case "boolean":
      // Parse string booleans
      if (typeof value === "string") {
        const trimmed = value.trim().toLowerCase();
        return trimmed === "true" || (trimmed !== "false" && null);
      }
      return typeof value === "boolean" || value == null ? value : Boolean(value);
    
    case "bigint":
      // Convert to BigInt if integer
      return typeof value === "bigint" || value == null
        ? value
        : Number.isInteger(
            typeof value !== "string" || value.trim() ? +value : NaN
          )
        ? BigInt(value)
        : void 0;
    
    case "integer":
    case "number":
      // Convert to number
      return typeof value === "number"
        ? value
        : value == null || (typeof value === "string" && !value.trim())
        ? NaN
        : Number(value);
    
    case "date":
      // Parse date from various formats
      if (value instanceof Date || value == null) {
        return value;
      }
      if (typeof value === "number") {
        return new Date(value);
      }
      const dateString = String(value).trim();
      return typeof value !== "string" || dateString
        ? new Date(cn.test(dateString) ? dateString : NaN)
        : null;
    
    case "array":
    case "object":
    case "buffer":
    case "other":
      // Return as-is
      return value;
    
    default:
      throw new Error(`Unable to coerce to type: ${targetType}`);
  }
}

// Transform and apply schema/type coercion to data rows
function un(dataRows, options) {
  const source = dataRows;
  
  // Extract and infer schema if needed
  let { schema, inferred } = (function(data) {
    const { columns } = data;
    let { schema } = data;
    
    // If schema is valid, use it as-is
    if ($t(schema)) {
      return { schema, inferred: false };
    }
    
    // Otherwise infer schema from data
    schema = mn(data, St(columns) ? columns : void 0);
    return { schema, inferred: true };
  })(dataRows);
  
  // Create type mapping from schema
  const typeMap = new Map(schema.map(({ name, type }) => [name, type]));
  
  // Apply custom type overrides if provided
  if (options.types) {
    for (const { name, type: customType } of options.types) {
      typeMap.set(name, customType);
      
      // Copy schema array if needed
      if (schema === inferred.schema) {
        schema = schema.slice();
      }
      
      // Update schema entry with new type
      const schemaIndex = schema.findIndex(s => s.name === name);
      if (schemaIndex > -1) {
        schema[schemaIndex] = { ...schema[schemaIndex], type: customType };
      }
    }
    
    // Coerce all rows with type map
    dataRows = dataRows.map(row => dn(row, typeMap, schema));
  } else if (inferred) {
    // If schema was inferred, coerce all rows
    dataRows = dataRows.map(row => dn(row, typeMap, schema));
  }
  
  return { source: dataRows, schema };
}

// Rename columns according to provided name mapping
function fn(rows, options) {
  if (!options.names) return rows;
  
  // Create mapping from old column name to new column info
  const nameMap = new Map(options.names.map(info => [info.column, info]));
  
  // Rename columns in each row
  return rows.map(row =>
    Object.fromEntries(
      Object.keys(row).map(columnName => [
        nameMap.get(columnName)?.name ?? columnName,
        row[columnName]
      ])
    )
  );
}

// Apply type coercion to a single row
function dn(row, typeMap, schema) {
  const coercedRow = {};
  
  for (const column of schema) {
    const targetType = typeMap.get(column.name);
    const value = row[column.name];
    
    // Use raw value if type is "raw", otherwise coerce
    coercedRow[column.name] = targetType === "raw" ? value : ln(value, targetType);
  }
  
  return coercedRow;
}

// Standard type names for inference
const pn = ["boolean", "integer", "number", "date", "bigint", "array", "object", "buffer"];

// Infer schema from data by analyzing column types
function mn(dataRows, columnNames = (function(rows) {
  const columns = new Set();
  for (const row of rows) {
    if (row) {
      for (const key in row) {
        if (Object.prototype.hasOwnProperty.call(row, key)) {
          columns.add(key);
        }
      }
    }
  }
  return Array.from(columns);
})(dataRows)) {
  const schema = [];
  const sampleRows = dataRows.slice(0, 100);
  
  for (const columnName of columnNames) {
    // Count type occurrences in sample
    const typeCounts = {
      boolean: 0,
      integer: 0,
      number: 0,
      date: 0,
      string: 0,
      array: 0,
      object: 0,
      bigint: 0,
      buffer: 0,
      defined: 0
    };
    
    for (const row of sampleRows) {
      let value = row[columnName];
      
      // Skip null/undefined values
      if (value == null) continue;
      
      const valueType = typeof value;
      
      // Classify non-string types
      if (valueType !== "string") {
        ++typeCounts.defined;
        
        if (Array.isArray(value)) {
          ++typeCounts.array;
        } else if (value instanceof Date) {
          ++typeCounts.date;
        } else if (value instanceof ArrayBuffer) {
          ++typeCounts.buffer;
        } else if (valueType === "number") {
          ++typeCounts.number;
          if (Number.isInteger(value)) {
            ++typeCounts.integer;
          }
        } else if (valueType in typeCounts) {
          ++typeCounts[valueType];
        }
      } else {
        // Classify string values
        const trimmedValue = value.trim();
        
        if (!trimmedValue) continue;
        
        ++typeCounts.defined;
        ++typeCounts.string;
        
        // Try to parse as boolean, number, or date
        if (/^(true|false)$/i.test(trimmedValue)) {
          ++typeCounts.boolean;
        } else if (trimmedValue && !isNaN(trimmedValue)) {
          ++typeCounts.number;
          if (Number.isInteger(+trimmedValue)) {
            ++typeCounts.integer;
          }
        } else if (cn.test(trimmedValue)) {
          ++typeCounts.date;
        }
      }
    }
    
    // Determine dominant type (at least 90% of defined values)
    const threshold = Math.max(1, 0.9 * typeCounts.defined);
    const inferredType = vt(pn, type => typeCounts[type] >= threshold ? typeCounts[type] : NaN) 
      ?? (typeCounts.string >= threshold ? "string" : "other");
    
    schema.push({
      name: columnName,
      type: inferredType,
      inferred: inferredType
    });
  }
  
  return schema;
}

// Workbook class for handling XLSX files
class Workbook {
  constructor(excelWorkbook) {
    Object.defineProperties(this, {
      _: { value: excelWorkbook },
      sheetNames: {
        value: excelWorkbook.worksheets.map(sheet => sheet.name),
        enumerable: true
      }
    });
  }
  
  // Get a sheet by name or index
  sheet(sheetRef, options) {
    // Resolve sheet name from index or string
    const sheetName = typeof sheetRef === "number"
      ? this.sheetNames[sheetRef]
      : this.sheetNames.includes(sheetRef + "") ? sheetRef + "" : null;
    
    if (sheetName == null) {
      throw new Error(`Sheet not found: ${sheetRef}`);
    }
    
    // Parse and return sheet data
    return (function(excelSheet, { range = undefined, headers = undefined } = {}) {
      // Parse range specification (e.g., "A1:C10")
      let [[minCol, minRow], [maxCol, maxRow]] = (function(
        rangeStr = ":",
        { columnCount, rowCount }
      ) {
        if (!(rangeStr += "").match(/^[A-Z]*\d*:[A-Z]*\d*$/)) {
          throw new Error("Malformed range specifier");
        }
        
        const [[startCol = 0, startRow = 0], [endCol = columnCount - 1, endRow = rowCount - 1]] =
          rangeStr.split(":").map(vn);
        
        return [[startCol, startRow], [endCol, endRow]];
      })(range, excelSheet);
      
      // Extract header row if specified
      const headerRow = headers ? excelSheet._rows[minRow++] : null;
      
      // Collect column names
      let columnNames = new Set(["#"]);
      for (let col = minCol; col <= maxCol; col++) {
        const headerCell = headerRow ? hn(headerRow.findCell(col + 1)) : null;
        let columnName = (headerCell && headerCell + "") || wn(col);
        
        // Ensure unique column names
        while (columnNames.has(columnName)) {
          columnName += "_";
        }
        columnNames.add(columnName);
      }
      
      columnNames = new Array(minCol).concat(Array.from(columnNames));
      
      // Extract rows
      const rows = new Array(maxRow - minRow + 1);
      for (let row = minRow; row <= maxRow; row++) {
        const rowObj = rows[row - minRow] = Object.create(null, {
          "#": { value: row + 1 }
        });
        
        const excelRow = excelSheet.getRow(row + 1);
        if (excelRow.hasValues) {
          for (let col = minCol; col <= maxCol; col++) {
            const cellValue = hn(excelRow.findCell(col + 1));
            if (cellValue != null) {
              rowObj[columnNames[col + 1]] = cellValue;
            }
          }
        }
      }
      
      rows.columns = columnNames.filter(() => true);
      return rows;
    })(this._.getWorksheet(sheetName), options);
  }
}

// Extract cell value from Excel cell, handling formulas and rich text
function hn(excelCell) {
  if (!excelCell) return;
  
  const { value } = excelCell;
  
  // Handle formula results
  if (value && typeof value === "object" && !(value instanceof Date)) {
    if (value.formula || value.sharedFormula) {
      return value.result && value.result.error ? NaN : value.result;
    }
    
    // Handle rich text
    if (value.richText) {
      return bn(value);
    }
    
    // Handle hyperlinked text
    if (value.text) {
      let text = value.text;
      if (text.richText) {
        text = bn(text);
      }
      return value.hyperlink && value.hyperlink !== text ? `${value.hyperlink} ${text}` : text;
    }
    
    return value;
  }
  
  return value;
}

// Join rich text segments
function bn(richText) {
  return richText.richText.map(segment => segment.text).join("");
}

// Convert column index to Excel column letter (e.g., 0 -> "A", 25 -> "Z", 26 -> "AA")
function wn(columnIndex) {
  let result = "";
  columnIndex++;
  
  do {
    result = String.fromCharCode(64 + (columnIndex % 26 || 26)) + result;
  } while (columnIndex = Math.floor((columnIndex - 1) / 26));
  
  return result;
}

// Parse Excel column letter to index (e.g., "A" -> 0, "Z" -> 25, "AA" -> 26)
function vn(cellRef) {
  const [, columnLetters, rowNumber] = cellRef.match(/^([A-Z]*)(\d*)$/);
  
  let columnIndex = 0;
  if (columnLetters) {
    for (let i = 0; i < columnLetters.length; i++) {
      columnIndex += Math.pow(26, columnLetters.length - i - 1) * (columnLetters.charCodeAt(i) - 64);
    }
  }
  
  return [
    columnIndex ? columnIndex - 1 : void 0,
    rowNumber ? +rowNumber - 1 : void 0
  ];
}

// Fetch file and validate response
async function yn(fileAttachment) {
  const response = await fetch(await fileAttachment.url());
  if (!response.ok) {
    throw new Error(`Unable to load file: ${fileAttachment.name}`);
  }
  return response;
}

// Parse delimited text data (CSV/TSV) and optionally infer schema
async function _n(fileAttachment, delimiter, { array = false, typed = false } = {}) {
  const text = await fileAttachment.text();
  
  // Select parser based on delimiter and array flag
  const parser = delimiter === "\t"
    ? (array ? _e : ye)
    : (array ? we : be);
  
  // If typed and not array, auto-infer schema
  if (typed === "auto" && !array) {
    const rows = parser(text);
    return (function(parsedRows, schema) {
      const typeMap = new Map(schema.map(({ name, type }) => [name, type]));
      return Object.assign(
        parsedRows.map(row => dn(row, typeMap, schema)),
        { schema }
      );
    })(rows, mn(rows, rows.columns));
  }
  
  // Otherwise parse with optional type conversion
  return parser(text, typed && ge);
}

// Base class for file attachments with lazy loading
class gn {
  constructor(name, mimeType) {
    Object.defineProperty(this, "name", {
      value: name,
      enumerable: true
    });
    if (mimeType !== void 0) {
      Object.defineProperty(this, "mimeType", {
        value: mimeType + "",
        enumerable: true
      });
    }
  }
  
  // Load file and get response blob
  async blob() {
    return (await yn(this)).blob();
  }
  
  // Load file and get response as array buffer
  async arrayBuffer() {
    return (await yn(this)).arrayBuffer();
  }
  
  // Load file and get response as text
  async text() {
    return (await yn(this)).text();
  }
  
  // Load file and parse as JSON
  async json() {
    return (await yn(this)).json();
  }
  
  // Load file and get response stream
  async stream() {
    return (await yn(this)).body;
  }
  
  // Load and parse as CSV
  async csv(options) {
    return _n(this, ",", options);
  }
  
  // Load and parse as TSV
  async tsv(options) {
    return _n(this, "\t", options);
  }
  
  // Load and create HTML image element
  async image(imageOptions) {
    const url = await this.url();
    return new Promise((resolve, reject) => {
      const image = new Image();
      
      // Handle CORS for cross-origin images
      if (new URL(url, document.baseURI).origin !== new URL(location).origin) {
        image.crossOrigin = "anonymous";
      }
      
      Object.assign(image, imageOptions);
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Unable to load file: ${this.name}`));
      image.src = url;
    });
  }
  
  // Load and parse as Apache Arrow format
  async arrow({ version = 4 } = {}) {
    switch (version) {
      case 4: {
        const [Arrow, response] = await Promise.all([
          ft(Re.resolve()),
          yn(this)
        ]);
        return Arrow.Table.from(response);
      }
      case 9: {
        const [Arrow, response] = await Promise.all([
          import(`${lt}${Ue.resolve()}`),
          yn(this)
        ]);
        return Arrow.tableFromIPC(response);
      }
      case 11: {
        const [Arrow, response] = await Promise.all([
          import(`${lt}${De.resolve()}`),
          yn(this)
        ]);
        return Arrow.tableFromIPC(response);
      }
      default:
        throw new Error(`unsupported arrow version: ${version}`);
    }
  }
  
  // Load and open as SQLite database
  async sqlite() {
    return SQLiteDatabaseClient.open(yn(this));
  }
  
  // Load and extract as zip archive
  async zip() {
    const [JSZip, arrayBuffer] = await Promise.all([
      ft(Oe.resolve()),
      this.arrayBuffer()
    ]);
    return new ZipArchive(await JSZip.loadAsync(arrayBuffer));
  }
  
  // Load and parse as XML
  async xml(mimeType = "application/xml") {
    return (new DOMParser).parseFromString(await this.text(), mimeType);
  }
  
  // Load and parse as HTML (XML variant)
  async html() {
    return this.xml("text/html");
  }
  
  // Load and parse as XLSX spreadsheet
  async xlsx() {
    const [ExcelJS, arrayBuffer] = await Promise.all([
      ft(ze.resolve()),
      this.arrayBuffer()
    ]);
    return new Workbook(
      await (new ExcelJS.Workbook).xlsx.load(arrayBuffer)
    );
  }
}

// File attachment class with URL storage
class FileAttachment extends gn {
  constructor(url, name, mimeType) {
    super(name, mimeType);
    Object.defineProperty(this, "_url", {
      value: url
    });
  }
  
  // Get file URL
  async url() {
    return await this._url + "";
  }
}

// Error handler for missing files
function En(filename) {
  throw new Error(`File not found: ${filename}`);
}

// ZIP archive wrapper
class ZipArchive {
  constructor(zipFile) {
    Object.defineProperty(this, "_", {
      value: zipFile
    });
    this.filenames = Object.keys(zipFile.files).filter(name => !zipFile.files[name].dir);
  }
  
  // Get entry from archive
  file(filename) {
    const entry = this._.file(filename += "");
    if (!entry || entry.dir) {
      throw new Error(`file not found: ${filename}`);
    }
    return new ZipArchiveEntry(entry);
  }
}

// ZIP archive entry wrapper
class ZipArchiveEntry extends gn {
  constructor(zipEntry) {
    super(zipEntry.name);
    Object.defineProperty(this, "_", {
      value: zipEntry
    });
    Object.defineProperty(this, "_url", {
      writable: true
    });
  }
  
  // Get or create object URL for entry
  async url() {
    return this._url || (this._url = this.blob().then(URL.createObjectURL));
  }
  
  // Get entry as blob
  async blob() {
    return this._.async("blob");
  }
  
  // Get entry as array buffer
  async arrayBuffer() {
    return this._.async("arraybuffer");
  }
  
  // Get entry as text
  async text() {
    return this._.async("text");
  }
  
  // Get entry as parsed JSON
  async json() {
    return JSON.parse(await this.text());
  }
}

// XML namespace mappings
var Cn = {
  math: "http://www.w3.org/1998/Math/MathML",
  svg: "http://www.w3.org/2000/svg",
  xhtml: "http://www.w3.org/1999/xhtml",
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace",
  xmlns: "http://www.w3.org/2000/xmlns/"
};

// Unique ID counter
var Nn = 0;

// Create unique object ID for SVG references
function xn(objectId) {
  return new Tn("O-" + (objectId == null ? "" : objectId + "-") + ++Nn);
}

// SVG object ID reference
function Tn(objectId) {
  this.id = objectId;
  this.href = new URL(`#${objectId}`, location) + "";
}

// Convert object ID to SVG url() reference
Tn.prototype.toString = function() {
  return "url(" + this.href + ")";
};

// DOM creation utilities
var An = Object.freeze({
  __proto__: null,
  
  // Create canvas element
  canvas: function(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  },
  
  // Create 2D canvas context with DPI scaling
  context2d: function(width, height, dpi) {
    if (dpi == null) dpi = devicePixelRatio;
    
    const canvas = document.createElement("canvas");
    canvas.width = width * dpi;
    canvas.height = height * dpi;
    canvas.style.width = width + "px";
    
    const context = canvas.getContext("2d");
    context.scale(dpi, dpi);
    return context;
  },
  
  // Create download link with button
  download: function(data, filename = "untitled", buttonText = "Save") {
    const link = document.createElement("a");
    const button = link.appendChild(document.createElement("button"));
    
    async function resetButton() {
      await new Promise(requestAnimationFrame);
      URL.revokeObjectURL(link.href);
      link.removeAttribute("href");
      button.textContent = buttonText;
      button.disabled = false;
    }
    
    button.textContent = buttonText;
    link.download = filename;
    
    link.onclick = async (event) => {
      if (button.disabled) return;
      
      if (link.href) return resetButton();
      
      button.disabled = true;
      button.textContent = "Saving…";
      
      try {
        const blob = await (typeof data === "function" ? data() : data);
        button.textContent = "Download";
        link.href = URL.createObjectURL(blob);
      } catch (error) {
        button.textContent = buttonText;
      }
      
      if (event.eventPhase) return resetButton();
      button.disabled = false;
    };
    
    return link;
  },
  
  // Create DOM element with namespace support
  element: function(tag, attributes) {
    let namespace, tagName = tag += "";
    const colonIndex = tagName.indexOf(":");
    
    if (colonIndex >= 0 && "xmlns" !== (namespace = tag.slice(0, colonIndex))) {
      tag = tag.slice(colonIndex + 1);
    }
    
    const element = Cn.hasOwnProperty(namespace)
      ? document.createElementNS(Cn[namespace], tag)
      : document.createElement(tag);
    
    if (attributes) {
      for (const attrName in attributes) {
        let ns, attrNamespace = attrName.indexOf(":");
        const attrValue = attributes[attrName];
        
        if (attrNamespace >= 0 && "xmlns" !== (attrNamespace = attrName.slice(0, attrNamespace))) {
          attrName = attrName.slice(attrNamespace + 1);
        }
        
        if (Cn.hasOwnProperty(attrNamespace)) {
          element.setAttributeNS(Cn[attrNamespace], attrName, attrValue);
        } else {
          element.setAttribute(attrName, attrValue);
        }
      }
    }
    
    return element;
  },
  
  // Create input element
  input: function(type) {
    const input = document.createElement("input");
    if (type != null) input.type = type;
    return input;
  },
  
  // Create range input
  range: function(min, max, step) {
    if (arguments.length === 1) {
      max = min;
      min = null;
    }
    
    const input = document.createElement("input");
    input.min = min = min == null ? 0 : +min;
    input.max = max = max == null ? 1 : +max;
    input.step = step == null ? "any" : step = +step;
    input.type = "range";
    return input;
  },
  
  // Create select element from options
  select: function(options) {
    const select = document.createElement("select");
    Array.prototype.forEach.call(options, (option) => {
      const optionElement = document.createElement("option");
      optionElement.value = optionElement.textContent = option;
      select.appendChild(optionElement);
    });
    return select;
  },
  
  // Create SVG element
  svg: function(width, height) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", [0, 0, width, height]);
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    return svg;
  },
  
  // Create text node
  text: function(content) {
    return document.createTextNode(content);
  },
  
  // Create unique object ID
  uid: xn
});

// File reader utilities
var jn = Object.freeze({
  __proto__: null,
  
  // Read file as array buffer
  buffer: function(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function() {
        resolve(reader.result);
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  },
  
  // Read file as text
  text: function(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function() {
        resolve(reader.result);
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  },
  
  // Read file as data URL
  url: function(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function() {
        resolve(reader.result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
});

// Return this (for iterator protocol)
function $n() {
  return this;
}

// Create disposable single-value iterator
function Sn(value, dispose) {
  let disposed = false;
  
  if (typeof dispose !== "function") {
    throw new Error("dispose is not a function");
  }
  
  return {
    [Symbol.iterator]: $n,
    
    next: () =>
      disposed
        ? { done: true }
        : (disposed = true, { done: false, value }),
    
    return: () => (
      disposed = true,
      dispose(value),
      { done: true }
    ),
    
    throw: () => ({
      done: (disposed = true)
    })
  };
}

// Create async observable from initializer
function qn(initializer) {
  let value, notify, resolved = false;
  
  const dispose = initializer((nextValue) => {
    if (notify) {
      notify(nextValue);
      notify = null;
    } else {
      resolved = true;
    }
    return (value = nextValue);
  });
  
  if (dispose != null && typeof dispose !== "function") {
    throw new Error(
      typeof dispose.then === "function"
        ? "async initializers are not supported"
        : "initializer returned something, but not a dispose function"
    );
  }
  
  return {
    [Symbol.iterator]: $n,
    throw: () => ({ done: true }),
    return: () => (
      dispose != null && dispose(),
      { done: true }
    ),
    
    next: function() {
      return {
        done: false,
        value: resolved
          ? (resolved = false, Promise.resolve(value))
          : new Promise(resolve => (notify = resolve))
      };
    }
  };
}

// Get value from form element
function On(element) {
  switch (element.type) {
    case "range":
    case "number":
      return element.valueAsNumber;
    case "date":
      return element.valueAsDate;
    case "checkbox":
      return element.checked;
    case "file":
      return element.multiple ? element.files : element.files[0];
    case "select-multiple":
      return Array.from(element.selectedOptions, option => option.value);
    default:
      return element.value;
  }
}

// Generator/Iterator utilities
var Ln = Object.freeze({
  __proto__: null,
  
  // Create disposable iterator
  disposable: Sn,
  
  // Filter iterator values
  filter: function*(iterator, predicate) {
    let item, index = -1;
    while (!(item = iterator.next()).done) {
      if (predicate(item.value, ++index)) {
        yield item.value;
      }
    }
  },
  
  // Create input observer from form element
  input: function(element) {
    return qn((notify) => {
      // Determine event type by element type
      const eventType = (function(el) {
        switch (el.type) {
          case "button":
          case "submit":
          case "checkbox":
            return "click";
          case "file":
            return "change";
          default:
            return "input";
        }
      })(element);
      
      const initialValue = On(element);
      
      function handler() {
        notify(On(element));
      }
      
      element.addEventListener(eventType, handler);
      
      if (initialValue !== void 0) {
        notify(initialValue);
      }
      
      return () => {
        element.removeEventListener(eventType, handler);
      };
    });
  },
  
  // Map iterator values
  map: function*(iterator, mapper) {
    let item, index = -1;
    while (!(item = iterator.next()).done) {
      yield mapper(item.value, ++index);
    }
  },
  
  // Create observable from initializer
  observe: qn,
  
  // Create queued observable
  queue: function(initializer) {
    let notify;
    const queue = [];
    
    const dispose = initializer((value) => {
      queue.push(value);
      if (notify) {
        notify(queue.shift());
        notify = null;
      }
      return value;
    });
    
    if (dispose != null && typeof dispose !== "function") {
      throw new Error(
        typeof dispose.then === "function"
          ? "async initializers are not supported"
          : "initializer returned something, but not a dispose function"
      );
    }
    
    return {
      [Symbol.iterator]: $n,
      throw: () => ({ done: true }),
      return: () => (
        dispose != null && dispose(),
        { done: true }
      ),
      
      next: function() {
        return {
          done: false,
          value: queue.length
            ? Promise.resolve(queue.shift())
            : new Promise(resolve => (notify = resolve))
        };
      }
    };
  },
  
  // Generate numeric range
  range: function*(start, stop, step) {
    start = +start;
    stop = +stop;
    
    const argCount = arguments.length;
    step = argCount < 2
      ? (stop = start, start = 0, 1)
      : argCount < 3
      ? 1
      : +step;
    
    let count = -1;
    const length = 0 | Math.max(0, Math.ceil((stop - start) / step));
    
    while (++count < length) {
      yield start + count * step;
    }
  },
  
  // Get value at index from iterator
  valueAt: function(iterator, index) {
    if (!(!isFinite(index = +index) || index < 0 || index !== (index | 0))) {
      let item, itemIndex = -1;
      while (!(item = iterator.next()).done) {
        if (++itemIndex === index) {
          return item.value;
        }
      }
    }
  },
  
  // Create web worker from code string
  worker: function(code) {
    const url = URL.createObjectURL(
      new Blob([code], { type: "text/javascript" })
    );
    const worker = new Worker(url);
    return Sn(worker, () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    });
  }
});

// HTML/SVG template processor - interpolates nodes and preserves them as comments
function kn(parseFunction, createFragment) {
  return function(strings) {
    let parsedElement, treeWalker, commentArray, nodeIndex, 
        stringIndex, stringCount, loopIndex, loopCount;
    
    let htmlString = strings[0];
    const nodes = [];
    let documentFragment = null;
    let nodeCount = -1;
    
    // Process arguments and build HTML string with node placeholders
    for (stringIndex = 1, stringCount = arguments.length; stringIndex < stringCount; ++stringIndex) {
      const arg = arguments[stringIndex];
      
      if (arg instanceof Node) {
        // Add node reference and placeholder comment
        nodes[++nodeCount] = arg;
        htmlString += "<!--o:" + nodeCount + "-->";
      } else if (Array.isArray(arg)) {
        // Process array elements
        for (loopIndex = 0, loopCount = arg.length; loopIndex < loopCount; ++loopIndex) {
          const item = arg[loopIndex];
          
          if (item instanceof Node) {
            // Create fragment if needed
            if (documentFragment === null) {
              nodes[++nodeCount] = (documentFragment = document.createDocumentFragment());
              htmlString += "<!--o:" + nodeCount + "-->";
            }
            documentFragment.appendChild(item);
          } else {
            // Regular text/string
            documentFragment = null;
            htmlString += item;
          }
        }
        documentFragment = null;
      } else {
        // Regular string argument
        htmlString += arg;
      }
      
      htmlString += strings[stringIndex];
    }
    
    // Parse HTML string into element
    parsedElement = parseFunction(htmlString);
    ++nodeCount;
    
    // Replace node placeholders with actual nodes
    if (nodeCount > 0) {
      commentArray = new Array(nodeCount);
      treeWalker = document.createTreeWalker(
        parsedElement,
        NodeFilter.SHOW_COMMENT,
        null,
        false
      );
      
      while (treeWalker.nextNode()) {
        const node = treeWalker.currentNode;
        if (/^o:/.test(node.nodeValue)) {
          commentArray[+node.nodeValue.slice(2)] = node;
        }
      }
      
      // Replace comments with actual nodes
      for (stringIndex = 0; stringIndex < nodeCount; ++stringIndex) {
        const comment = commentArray[stringIndex];
        if (comment) {
          comment.parentNode.replaceChild(nodes[stringIndex], comment);
        }
      }
    }
    
    // Return appropriate element type
    if (parsedElement.childNodes.length === 1) {
      return parsedElement.removeChild(parsedElement.firstChild);
    } else if (parsedElement.nodeType === 11) {
      // DocumentFragment
      const wrapper = createFragment();
      wrapper.appendChild(parsedElement);
      return wrapper;
    } else {
      return parsedElement;
    }
  };
}

// HTML template tag
const Mn = kn(
  function(html) {
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    return document.importNode(template.content, true);
  },
  function() {
    return document.createElement("span");
  }
);

// Mutable observable value
function In(initialValue) {
  let notify;
  Object.defineProperties(this, {
    generator: {
      value: qn((callback) => {
        notify = callback;
      })
    },
    value: {
      get: () => initialValue,
      set: (nextValue) => notify((initialValue = nextValue))
    }
  });
  
  if (initialValue !== void 0) {
    notify(initialValue);
  }
}

// Generator that yields current timestamp continuously
function* Pn() {
  for (;;) {
    yield Date.now();
  }
}

// Delay/timing utilities
var Rn = new Map();

// Wait until time and resolve with value
function Un(time, value) {
  let scheduled = Rn.get((time = +time));
  
  if (scheduled) {
    return scheduled.then(() => value);
  }
  
  const now = Date.now();
  if (now >= time) {
    return Promise.resolve(value);
  }
  
  // Schedule timeout
  return (function(startTime, targetTime) {
    const promise = new Promise((resolve) => {
      Rn.delete(targetTime);
      const delay = targetTime - startTime;
      
      if (!(delay > 0)) {
        throw new Error("invalid time");
      }
      if (delay > 2147483647) {
        throw new Error("too long to wait");
      }
      
      setTimeout(resolve, delay);
    });
    
    Rn.set(targetTime, promise);
    return promise;
  })(now, time).then(() => value);
}

// Timing utilities object
var Dn = Object.freeze({
  __proto__: null,
  
  // Delay execution
  delay: function(delayMs, value) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(value);
      }, delayMs);
    });
  },
  
  // Execute on next tick interval
  tick: function(intervalMs, value) {
    return Un(
      Math.ceil((Date.now() + 1) / intervalMs) * intervalMs,
      value
    );
  },
  
  // Wait until time
  when: Un
});

// Resolve module identifier to URL
function Fn(moduleId, baseUrl) {
  // Absolute URLs pass through
  if (/^(\w+:)|\/\//i.test(moduleId)) {
    return moduleId;
  }
  
  // Relative URLs
  if (/^[.]{0,2}\//i.test(moduleId)) {
    return new URL(moduleId, baseUrl == null ? location : baseUrl).href;
  }
  
  // Invalid names
  if (!moduleId.length || /^[\s._]/.test(moduleId) || /\s$/.test(moduleId)) {
    throw new Error("illegal name");
  }
  
  // NPM packages
  return "https://unpkg.com/" + moduleId;
}

// SVG template tag
const Bn = kn(
  function(svg) {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = svg.trim();
    return g;
  },
  function() {
    return document.createElementNS("http://www.w3.org/2000/svg", "g");
  }
);

// Utility reference to String.raw
var zn = String.raw;

// Load stylesheet from URL
function Wn(url) {
  return new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    link.onerror = reject;
    link.onload = resolve;
    document.head.appendChild(link);
  });
}

// Observe window resize
function Hn() {
  return qn((notify) => {
    let width = notify(document.body.clientWidth);
    
    function handleResize() {
      const newWidth = document.body.clientWidth;
      if (newWidth !== width) {
        notify((width = newWidth));
      }
    }
    
    window.addEventListener("resize", handleResize);
    
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  });
}

const Library = Object.assign(
  Object.defineProperties(
    (function(require) {
      // Resolve require function to use
      const moduleRequire = require == null ? ft : at(require);
      let libraryProperties;
      
      // Define all library properties on the current context
      Object.defineProperties(this, (libraryProperties = {
        // File attachment
        FileAttachment: () => En,
        
        // Mutable value
        Mutable: () => In,
        
        // Current time
        now: Pn,
        
        // Window width
        width: Hn,
        
        // Graphviz renderer
        dot: () => moduleRequire(Ae.resolve()),
        
        // HTL template
        htl: () => moduleRequire(qe.resolve()),
        
        // HTML template
        html: () => Mn,
        
        // Markdown renderer with syntax highlighting
        md: (() => function(markdownSource) {
          return moduleRequire(Le.resolve()).then((markdownRenderer) => {
            return kn(
              (htmlString) => {
                const div = document.createElement("div");
                div.innerHTML = markdownRenderer(htmlString, { langPrefix: "" }).trim();
                const codeBlocks = div.querySelectorAll("pre code[class]");
                
                if (codeBlocks.length > 0) {
                  return moduleRequire(je.resolve()).then((highlighter) => {
                    codeBlocks.forEach((codeBlock) => {
                      function highlight() {
                        highlighter.highlightBlock(codeBlock);
                        codeBlock.parentNode.classList.add("observablehq--md-pre");
                      }
                      
                      if (highlighter.getLanguage(codeBlock.className)) {
                        highlight();
                      } else {
                        moduleRequire(je.resolve("async-languages/index.js")).then((languages) => {
                          if (languages.has(codeBlock.className)) {
                            return moduleRequire(
                              je.resolve("async-languages/" + languages.get(codeBlock.className))
                            ).then((language) => {
                              highlighter.registerLanguage(codeBlock.className, language);
                            });
                          }
                        }).then(highlight, highlight);
                      }
                    });
                  });
                }
                
                return div;
              },
              () => document.createElement("div")
            );
          });
        })(),
        
        // SVG renderer
        svg: () => Bn,
        
        // LaTeX renderer
        tex: (() => function(latexSource) {
          return Promise.all([
            moduleRequire($e.resolve()),
            moduleRequire.resolve($e.resolve("dist/katex.min.css")).then(Wn)
          ]).then((results) => {
            const katex = results[0];
            const renderKaTeX = createRender();
            
            function createRender(displayMode) {
              return function(source) {
                const div = document.createElement("div");
                katex.render(zn.apply(String, arguments), div, displayMode);
                return div.removeChild(div.firstChild);
              };
            }
            
            const renderer = createRender();
            renderer.options = createRender;
            renderer.block = createRender({ displayMode: true });
            return renderer;
          });
        })(),
        
        // Module namespace
        _: () => moduleRequire(Se.resolve()),
        
        // Apache Arrow with alias
        aq: () => moduleRequire.alias({ "apache-arrow": Re.resolve() })(Fe.resolve()),
        
        // Apache Arrow
        Arrow: () => moduleRequire(Re.resolve()),
        
        // D3 visualization
        d3: () => moduleRequire(Ne.resolve()),
        
        // DuckDB client
        DuckDBClient: () => DuckDBClient,
        
        // Input controls
        Inputs: () => moduleRequire(xe.resolve()).then((inputs) => ({
          ...inputs,
          file: inputs.fileOf(gn)
        })),
        
        // Leaflet map
        L: (() => async function(require) {
          const leaflet = await require(He.resolve());
          if (!leaflet._style) {
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = await require.resolve(He.resolve("dist/leaflet.css"));
            leaflet._style = document.head.appendChild(link);
          }
          return leaflet;
        })(),
        
        // Mermaid diagrams
        mermaid: (() => async function(require) {
          const mermaid = await require(We.resolve());
          mermaid.initialize({ securityLevel: "loose", theme: "neutral" });
          
          return function(diagramSource) {
            const div = document.createElement("div");
            div.innerHTML = mermaid.render(xn().id, String.raw.apply(String, arguments));
            return div.removeChild(div.firstChild);
          };
        })(),
        
        // Observable Plot
        Plot: () => moduleRequire(Te.resolve()),
        
        // Query API
        __query: () => It,
        
        // Module require function
        require: () => moduleRequire,
        
        // Resolve package name to URL
        resolve: () => Fn,
        
        // SQLite loader
        SQLite: () => dt(moduleRequire),
        
        // SQLite database client
        SQLiteDatabaseClient: () => SQLiteDatabaseClient,
        
        // TopoJSON
        topojson: () => moduleRequire(Be.resolve()),
        
        // Vega-Lite
        vl: (() => async function(require) {
          const [vega, vegaLite, vegaLiteCompiler] = await Promise.all([
            Me,
            Ie,
            Pe
          ].map((resolver) => require(resolver.resolve())));
          
          return vegaLiteCompiler.register(vega, vegaLite);
        })(),
        
        // Built-in datasets
        aapl: () => new FileAttachment("https://static.observableusercontent.com/files/3ccff97fd2d93da734e76829b2b066eafdaac6a1fafdec0faf6ebc443271cfc109d29e80dd217468fcb2aff1e6bffdc73f356cc48feb657f35378e6abbbb63b9").csv({ typed: true }),
        
        alphabet: () => new FileAttachment("https://static.observableusercontent.com/files/75d52e6c3130b1cae83cda89305e17b50f33e7420ef205587a135e8562bcfd22e483cf4fa2fb5df6dff66f9c5d19740be1cfaf47406286e2eb6574b49ffc685d").csv({ typed: true }),
        
        cars: () => new FileAttachment("https://static.observableusercontent.com/files/048ec3dfd528110c0665dfa363dd28bc516ffb7247231f3ab25005036717f5c4c232a5efc7bb74bc03037155cb72b1abe85a33d86eb9f1a336196030443be4f6").csv({ typed: true }),
        
        citywages: () => new FileAttachment("https://static.observableusercontent.com/files/39837ec5121fcc163131dbc2fe8c1a2e0b3423a5d1e96b5ce371e2ac2e20a290d78b71a4fb08b9fa6a0107776e17fb78af313b8ea70f4cc6648fad68ddf06f7a").csv({ typed: true }),
        
        diamonds: () => new FileAttachment("https://static.observableusercontent.com/files/87942b1f5d061a21fa4bb8f2162db44e3ef0f7391301f867ab5ba718b225a63091af20675f0bfe7f922db097b217b377135203a7eab34651e21a8d09f4e37252").csv({ typed: true }),
        
        flare: () => new FileAttachment("https://static.observableusercontent.com/files/a6b0d94a7f5828fd133765a934f4c9746d2010e2f342d335923991f31b14120de96b5cb4f160d509d8dc627f0107d7f5b5070d2516f01e4c862b5b4867533000").csv({ typed: true }),
        
        industries: () => new FileAttachment("https://static.observableusercontent.com/files/76f13741128340cc88798c0a0b7fa5a2df8370f57554000774ab8ee9ae785ffa2903010cad670d4939af3e9c17e5e18e7e05ed2b38b848ac2fc1a0066aa0005f").csv({ typed: true }),
        
        miserables: () => new FileAttachment("https://static.observableusercontent.com/files/31d904f6e21d42d4963ece9c8cc4fbd75efcbdc404bf511bc79906f0a1be68b5a01e935f65123670ed04e35ca8cae3c2b943f82bf8db49c5a67c85cbb58db052").json(),
        
        olympians: () => new FileAttachment("https://static.observableusercontent.com/files/31ca24545a0603dce099d10ee89ee5ae72d29fa55e8fc7c9ffb5ded87ac83060d80f1d9e21f4ae8eb04c1e8940b7287d179fe8060d887fb1f055f430e210007c").csv({ typed: true }),
        
        penguins: () => new FileAttachment("https://static.observableusercontent.com/files/715db1223e067f00500780077febc6cebbdd90c151d3d78317c802732252052ab0e367039872ab9c77d6ef99e5f55a0724b35ddc898a1c99cb14c31a379af80a").csv({ typed: true }),
        
        pizza: () => new FileAttachment("https://static.observableusercontent.com/files/c653108ab176088cacbb338eaf2344c4f5781681702bd6afb55697a3f91b511c6686ff469f3e3a27c75400001a2334dbd39a4499fe46b50a8b3c278b7d2f7fb5").csv({ typed: true }),
        
        weather: () => new FileAttachment("https://static.observableusercontent.com/files/693a46b22b33db0f042728700e0c73e836fa13d55446df89120682d55339c6db7cc9e574d3d73f24ecc9bc7eb9ac9a1e7e104a1ee52c00aab1e77eb102913c1f").csv({ typed: true }),
        
        // DOM utilities
        DOM: An,
        
        // File utilities
        Files: jn,
        
        // Generator utilities
        Generators: Ln,
        
        // Promise utilities
        Promises: Dn
      }, Object.fromEntries(Object.entries(libraryProperties).map(Vn)))
      
      // Return undefined implicitly
    }),
    {
      // Resolve method - getter only
      resolve: {
        get: () => ft.resolve,
        enumerable: true,
        configurable: true
      },
      
      // Require function - getter and setter
      require: {
        get: () => ft,
        set: function(value) {
          ft = value;
        },
        enumerable: true,
        configurable: true
      }
    }
  ),
  {
    // Additional static properties
    resolveFrom: nt,
    requireFrom: at
  }
);function Vn([e,t]){return[e,{value:t,writable:!0,enumerable:!0}]}class RuntimeError extends Error{constructor(e,t){super(e),this.input=t}}function Gn(e){return()=>e}function Yn(e){return e}RuntimeError.prototype.name="RuntimeError";const Zn=Array.prototype.map;function Jn(){}const Kn=Symbol("no-observer");function Variable(e,t,n,r){var a;n||(n=Kn),Object.defineProperties(this,{_observer:{value:n,writable:!0},_definition:{value:tr,writable:!0},_duplicate:{value:void 0,writable:!0},_duplicates:{value:void 0,writable:!0},_indegree:{value:NaN,writable:!0},_inputs:{value:[],writable:!0},_invalidate:{value:Jn,writable:!0},_module:{value:t},_name:{value:null,writable:!0},_outputs:{value:new Set,writable:!0},_promise:{value:Promise.resolve(void 0),writable:!0},_reachable:{value:n!==Kn,writable:!0},_rejector:{value:(a=this,e=>{if(e===nr)throw e;if(e===tr)throw new RuntimeError(`${a._name} is not defined`,a._name);if(e instanceof Error&&e.message)throw new RuntimeError(e.message,a._name);throw new RuntimeError(`${a._name} could not be resolved`,a._name)})},_shadow:{value:Xn(t,r)},_type:{value:e},_value:{value:void 0,writable:!0},_version:{value:0,writable:!0}})}function Xn(e,t){return t?.shadow?new Map(Object.entries(t.shadow).map((([t,n])=>[t,new Variable(2,e).define([],n)]))):null}function Qn(e){e._module._runtime._dirty.add(e),e._outputs.add(this)}function er(e){e._module._runtime._dirty.add(e),e._outputs.delete(this)}function tr(){throw tr}function nr(){throw nr}function rr(e){return()=>{throw new RuntimeError(`${e} is defined more than once`)}}function ar(e,t,n){const r=this._module._scope,a=this._module._runtime;if(this._inputs.forEach(er,this),t.forEach(Qn,this),this._inputs=t,this._definition=n,this._value=void 0,n===Jn?a._variables.delete(this):a._variables.add(this),e!==this._name||r.get(e)!==this){let t,o;if(this._name)if(this._outputs.size)r.delete(this._name),o=this._module._resolve(this._name),o._outputs=this._outputs,this._outputs=new Set,o._outputs.forEach((function(e){e._inputs[e._inputs.indexOf(this)]=o}),this),o._outputs.forEach(a._updates.add,a._updates),a._dirty.add(o).add(this),r.set(this._name,o);else if((o=r.get(this._name))===this)r.delete(this._name);else{if(3!==o._type)throw new Error;o._duplicates.delete(this),this._duplicate=void 0,1===o._duplicates.size&&(o=o._duplicates.keys().next().value,t=r.get(this._name),o._outputs=t._outputs,t._outputs=new Set,o._outputs.forEach((function(e){e._inputs[e._inputs.indexOf(t)]=o})),o._definition=o._duplicate,o._duplicate=void 0,a._dirty.add(t).add(o),a._updates.add(o),r.set(this._name,o))}if(this._outputs.size)throw new Error;e&&((o=r.get(e))?3===o._type?(this._definition=rr(e),this._duplicate=n,o._duplicates.add(this)):2===o._type?(this._outputs=o._outputs,o._outputs=new Set,this._outputs.forEach((function(e){e._inputs[e._inputs.indexOf(o)]=this}),this),a._dirty.add(o).add(this),r.set(e,this)):(o._duplicate=o._definition,this._duplicate=n,t=new Variable(3,this._module),t._name=e,t._definition=this._definition=o._definition=rr(e),t._outputs=o._outputs,o._outputs=new Set,t._outputs.forEach((function(e){e._inputs[e._inputs.indexOf(o)]=t})),t._duplicates=new Set([this,o]),a._dirty.add(o).add(t),a._updates.add(o).add(t),r.set(e,t)):r.set(e,this)),this._name=e}return this._version>0&&++this._version,a._updates.add(this),a._compute(),this}Object.defineProperties(Variable.prototype,{_pending:{value:function(){this._observer.pending&&this._observer.pending()},writable:!0,configurable:!0},_fulfilled:{value:function(e){this._observer.fulfilled&&this._observer.fulfilled(e,this._name)},writable:!0,configurable:!0},_rejected:{value:function(e){this._observer.rejected&&this._observer.rejected(e,this._name)},writable:!0,configurable:!0},_resolve:{value:function(e){return this._shadow?.get(e)??this._module._resolve(e)},writable:!0,configurable:!0},define:{value:function(e,t,n){switch(arguments.length){case 1:n=e,e=t=null;break;case 2:n=t,"string"==typeof e?t=null:(t=e,e=null)}return ar.call(this,null==e?null:String(e),null==t?[]:Zn.call(t,this._resolve,this),"function"==typeof n?n:Gn(n))},writable:!0,configurable:!0},delete:{value:function(){return ar.call(this,null,[],Jn)},writable:!0,configurable:!0},import:{value:function(e,t,n){arguments.length<3&&(n=t,t=e);return ar.call(this,String(t),[n._resolve(String(e))],Yn)},writable:!0,configurable:!0}});const or=Symbol("variable"),ir=Symbol("invalidation"),sr=Symbol("visibility");function Module(e,t=[]){Object.defineProperties(this,{_runtime:{value:e},_scope:{value:new Map},_builtins:{value:new Map([["@variable",or],["invalidation",ir],["visibility",sr],...t])},_source:{value:null,writable:!0}})}async function cr(e,t){await e._compute();try{return await t._promise}catch(n){if(n===nr)return cr(e,t);throw n}}function lr(e){return e._name}Object.defineProperties(Module.prototype,{_resolve:{value:function(e){let t,n=this._scope.get(e);if(!n)if(n=new Variable(2,this),this._builtins.has(e))n.define(e,Gn(this._builtins.get(e)));else if(this._runtime._builtin._scope.has(e))n.import(e,this._runtime._builtin);else{try{t=this._runtime._global(e)}catch(t){return n.define(e,function(e){return()=>{throw e}}(t))}void 0===t?this._scope.set(n._name=e,n):n.define(e,Gn(t))}return n},writable:!0,configurable:!0},redefine:{value:function(e){const t=this._scope.get(e);if(!t)throw new RuntimeError(`${e} is not defined`);if(3===t._type)throw new RuntimeError(`${e} is defined more than once`);return t.define.apply(t,arguments)},writable:!0,configurable:!0},define:{value:function(){const e=new Variable(1,this);return e.define.apply(e,arguments)},writable:!0,configurable:!0},derive:{value:function(e,t){const n=new Map,r=new Set,a=[];function o(e){let t=n.get(e);return t||(t=new Module(e._runtime,e._builtins),t._source=e,n.set(e,t),a.push([t,e]),r.add(e),t)}const i=o(this);for(const n of e){const{alias:e,name:r}="object"==typeof n?n:{name:n};i.import(r,null==e?r:e,t)}for(const e of r)for(const[t,n]of e._scope)if(n._definition===Yn){if(e===this&&i._scope.has(t))continue;const r=n._inputs[0]._module;r._source&&o(r)}for(const[e,t]of a)for(const[r,a]of t._scope){const t=e._scope.get(r);if(!t||2===t._type)if(a._definition===Yn){const t=a._inputs[0],o=t._module;e.import(t._name,r,n.get(o)||o)}else e.define(r,a._inputs.map(lr),a._definition)}return i},writable:!0,configurable:!0},import:{value:function(){const e=new Variable(1,this);return e.import.apply(e,arguments)},writable:!0,configurable:!0},value:{value:async function(e){let t=this._scope.get(e);if(!t)throw new RuntimeError(`${e} is not defined`);if(t._observer!==Kn)return cr(this._runtime,t);t=this.variable(!0).define([e],Yn);try{return await cr(this._runtime,t)}finally{t.delete()}},writable:!0,configurable:!0},variable:{value:function(e,t){return new Variable(1,this,e,t)},writable:!0,configurable:!0},builtin:{value:function(e,t){this._builtins.set(e,t)},writable:!0,configurable:!0}});const ur="function"==typeof requestAnimationFrame?requestAnimationFrame:"function"==typeof setImmediate?setImmediate:e=>setTimeout(e,0);function Runtime(e=new Library,t=yr){const n=this.module();if(Object.defineProperties(this,{_dirty:{value:new Set},_updates:{value:new Set},_precomputes:{value:[],writable:!0},_computing:{value:null,writable:!0},_init:{value:null,writable:!0},_modules:{value:new Map},_variables:{value:new Set},_disposed:{value:!1,writable:!0},_builtin:{value:n},_global:{value:t}}),e)for(const t in e)new Variable(2,n).define(t,[],e[t])}function fr(e){const t=new Set(e._inputs);for(const n of t){if(n===e)return!0;n._inputs.forEach(t.add,t)}return!1}function dr(e){++e._indegree}function pr(e){--e._indegree}function mr(e){return e._promise.catch(e._rejector)}function hr(e){return new Promise((function(t){e._invalidate=t}))}function br(e,t){let n,r,a="function"==typeof IntersectionObserver&&t._observer&&t._observer._node,o=!a,i=Jn,s=Jn;return a&&(r=new IntersectionObserver((([e])=>(o=e.isIntersecting)&&(n=null,i()))),r.observe(a),e.then((()=>(r.disconnect(),r=null,s())))),function(e){return o?Promise.resolve(e):r?(n||(n=new Promise(((e,t)=>(i=e,s=t)))),n.then((()=>e))):Promise.reject()}}function wr(e){e._invalidate(),e._invalidate=Jn,e._pending();const t=e._value,n=++e._version;let r=null;const a=e._promise=(e._inputs.length?Promise.all(e._inputs.map(mr)).then((function(a){if(e._version!==n)throw nr;for(let t=0,n=a.length;t<n;++t)switch(a[t]){case ir:a[t]=r=hr(e);break;case sr:r||(r=hr(e)),a[t]=br(r,e);break;case or:a[t]=e}return e._definition.apply(t,a)})):new Promise((n=>n(e._definition.call(t))))).then((function(t){if(e._version!==n)throw nr;if(function(e){return e&&"function"==typeof e.next&&"function"==typeof e.return}(t))return(r||hr(e)).then((a=t,function(){a.return()})),function(e,t,n){const r=e._module._runtime;let a;function o(e){return new Promise((e=>e(n.next(a)))).then((({done:t,value:n})=>t?void 0:Promise.resolve(n).then(e)))}function i(){const n=o((o=>{if(e._version!==t)throw nr;return a=o,s(o,n).then((()=>r._precompute(i))),e._fulfilled(o),o}));n.catch((r=>{r!==nr&&e._version===t&&(s(void 0,n),e._rejected(r))}))}function s(t,n){return e._value=t,e._promise=n,e._outputs.forEach(r._updates.add,r._updates),r._compute()}return o((n=>{if(e._version!==t)throw nr;return a=n,r._precompute(i),n}))}(e,n,t);var a;return t}));a.then((t=>{e._value=t,e._fulfilled(t)}),(t=>{t!==nr&&e._version===n&&(e._value=void 0,e._rejected(t))}))}function vr(e,t){e._invalidate(),e._invalidate=Jn,e._pending(),++e._version,e._indegree=NaN,(e._promise=Promise.reject(t)).catch(Jn),e._value=void 0,e._rejected(t)}function yr(e){return globalThis[e]}Object.defineProperties(Runtime.prototype,{_precompute:{value:function(e){this._precomputes.push(e),this._compute()},writable:!0,configurable:!0},_compute:{value:function(){return this._computing||(this._computing=this._computeSoon())},writable:!0,configurable:!0},_computeSoon:{value:function(){return new Promise(ur).then((()=>this._disposed?void 0:this._computeNow()))},writable:!0,configurable:!0},_computeNow:{value:async function(){let e,t,n=[],r=this._precomputes;if(r.length){this._precomputes=[];for(const e of r)e();await function(e=0){let t=Promise.resolve();for(let n=0;n<e;++n)t=t.then((()=>{}));return t}(3)}e=new Set(this._dirty),e.forEach((function(t){t._inputs.forEach(e.add,e);const n=function(e){if(e._observer!==Kn)return!0;const t=new Set(e._outputs);for(const e of t){if(e._observer!==Kn)return!0;e._outputs.forEach(t.add,t)}return!1}(t);n>t._reachable?this._updates.add(t):n<t._reachable&&t._invalidate(),t._reachable=n}),this),e=new Set(this._updates),e.forEach((function(t){t._reachable?(t._indegree=0,t._outputs.forEach(e.add,e)):(t._indegree=NaN,e.delete(t))})),this._computing=null,this._updates.clear(),this._dirty.clear(),e.forEach((function(e){e._outputs.forEach(dr)}));do{for(e.forEach((function(e){0===e._indegree&&n.push(e)}));t=n.pop();)wr(t),t._outputs.forEach(a),e.delete(t);e.forEach((function(t){fr(t)&&(vr(t,new RuntimeError("circular definition")),t._outputs.forEach(pr),e.delete(t))}))}while(e.size);function a(e){0==--e._indegree&&n.push(e)}},writable:!0,configurable:!0},dispose:{value:function(){this._computing=Promise.resolve(),this._disposed=!0,this._variables.forEach((e=>{e._invalidate(),e._version=NaN}))},writable:!0,configurable:!0},module:{value:function(e,t=Jn){let n;if(void 0===e)return(n=this._init)?(this._init=null,n):new Module(this);if(n=this._modules.get(e),n)return n;this._init=n=new Module(this),this._modules.set(e,n);try{e(this,t)}finally{this._init=null}return n},writable:!0,configurable:!0},fileAttachments:{value:function(e){return Object.assign((t=>{const n=e(t+="");if(null==n)throw new Error(`File not found: ${t}`);if("object"==typeof n&&"url"in n){const{url:e,mimeType:r}=n;return new FileAttachment(e,t,r)}return new FileAttachment(n,t)}),{prototype:FileAttachment.prototype})},writable:!0,configurable:!0}});
    export{Inspector,Library,Runtime,RuntimeError};
