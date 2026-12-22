function snakeCase(text) {
    return text.toLowerCase().split(" ").join("_");
}

function scanHeaders(parentElem, maxLevel) {
    var headers = parentElem.querySelectorAll("h1, h2, h3, h4, h5, h6, A1, A2, A3");
    var temp = [];
    var processed = {};
    
    var hCounters = [0, 0, 0, 0, 0, 0, 0];
    var aCounters = [0, 0, 0, 0, 0, 0, 0];
    
    for (var i = 0; i < headers.length; i++) {
        var h = headers[i];
        var tag = h.tagName.toUpperCase();
        var isApp = tag.startsWith('A');
        
        var level = parseInt(tag.replace('H', '').replace('A', ''));
        if (isNaN(level) || level > maxLevel) continue;

        var active = isApp ? aCounters : hCounters;
        active[level]++;
        for (var j = level + 1; j < active.length; j++) { active[j] = 0; }

        var numStr = "";
        if (isApp) {
            var letter = String.fromCharCode(64 + active[1]); 
            if (level === 1) numStr = "Appendix " + letter;
            else if (level === 2) numStr = letter + active[2];
            else numStr = letter + active[2] + "." + active[3];
        } else {
            numStr = active.slice(1, level + 1).join('.');
        }

        var id = h.getAttribute("id");
        if (!id) {
            id = snakeCase(h.innerText);
            if (processed[id]) id += "_" + (++processed[id]);
            else processed[id] = 1;
            h.setAttribute("id", id);
        }

        temp.push({ 'level': level, 'name': h.innerText, 'id': id, 'number': numStr });
    }
    return temp;
}

function makeList(params) {
    var target = document.querySelector(params.target || "#toc");
    var parent = document.querySelector(params.parent || "article") || document.body;
    if (!target) return;

    var headers = scanHeaders(parent, params.maxLevel || 3);
    if (headers.length === 0) return;

    var rootUl = document.createElement("ul");
    rootUl.style.paddingLeft = "0px";
    
    for (var i = 0; i < headers.length; i++) {
        var item = headers[i];
        var li = document.createElement("li");
        
        // Adjust indentation: Level 1 is 0, Level 2 is 20px, etc.
        li.style.marginLeft = ((item.level - 1) * 20) + "px";
        
        var a = document.createElement("a");
        a.href = "#" + item.id;
        
        // Removed <b> tags for "Normal Text" look
        // Added a dot and space after the number for standard TOC formatting
        a.innerHTML = item.number + ". " + item.name;
        
        li.appendChild(a);
        rootUl.appendChild(li);
    }
    target.appendChild(rootUl);
}