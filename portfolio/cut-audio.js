/* A single Cut inspector for the existing project audio workflows. */
(() => {
    "use strict";

    // Portfolio edition of the Lumify Cut inspector. Only the saved audio tools are exposed.
    const tools = [["score","Score","music"],["sound","Sound","headphones"],["media","Mix","sliders"]];
    const editor = new Set(["score", "voice", "media", "lip"]);
    const el = (tag, className, copy = "") => {
        const element = document.createElement(tag);
        element.className = className;
        element.textContent = copy;
        return element;
    };
    const icon = name => {
        const element = el("i", "fa-solid fa-" + name);
        element.setAttribute("aria-hidden", "true");
        return element;
    };
    function studioMark() {
        const mark = el("img", "projectCutAudioStudioMark");
        mark.src = "media/ultramarine/audio-studio.svg";
        mark.alt = "";
        mark.setAttribute("aria-hidden", "true");
        return mark;
    }
    const button = (className, label, glyph, action) => {
        const element = el("button", className);
        element.type = "button";
        element.append(icon(glyph), el("span", "", label));
        element.addEventListener("click", action);
        return element;
    };

    function create(host, options) {
        const {trigger, screenHost} = options;
        let player = options.player;
        trigger.replaceChildren(studioMark(), el("span", "", "Audio Studio"));
        const panel = el("aside", "projectCutAudioStudio");
        panel.id = "projectCutAudioStudio";
        panel.hidden = true;
        panel.setAttribute("aria-labelledby", "projectCutAudioStudioTitle");
        const header = el("header", "projectCutAudioStudioHeader");
        const title = el("div", "projectCutAudioStudioTitle");
        const heading = el("h3", "", "Audio Studio");
        heading.id = "projectCutAudioStudioTitle";
        title.append(studioMark(), heading);
        const context = el("p", "projectCutAudioStudioContext");
        context.setAttribute("aria-live", "polite");
        const exit = button("projectWindowAction projectWindowAction--quiet projectCutAudioStudioClose", "Close Audio Studio", "xmark", () => close());
        exit.setAttribute("aria-label", "Close Audio Studio");
        exit.title = "Close Audio Studio";
        header.append(title, exit, context);
        const tabs = el("div", "projectCutAudioStudioTabs");
        tabs.setAttribute("role", "tablist");
        tabs.setAttribute("aria-label", "Audio tools");
        const body = el("div", "projectCutAudioStudioBody");
        body.id = "projectCutAudioStudioBody";
        body.setAttribute("role", "tabpanel");
        body.tabIndex = 0;
        const notice = el("p", "projectCutAudioStudioNotice");
        notice.setAttribute("role", "status");
        panel.append(header, tabs, notice, body);
        host.append(panel);

        let tool = "score", target = null, mounted = false, preview = null, character = null;
        let scope = "", workflow = {};
        const tabButtons = tools.map(([key, label, glyph]) => {
            const tab = button("projectWindowAction projectWindowAction--quiet", label, glyph, () => select(key, true));
            tab.id = "projectCutAudioStudioTab-" + key;
            tab.dataset.cutAudioTool = key;
            tab.setAttribute("role", "tab");
            tab.setAttribute("aria-controls", body.id);
            tab.addEventListener("keydown", event => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                const available = tabButtons.filter(item => !item.hidden), index = available.indexOf(tab);
                const next = event.key === "Home" ? 0 : event.key === "End" ? available.length - 1
                    : (index + (event.key === "ArrowLeft" ? -1 : 1) + available.length) % available.length;
                select(available[next].dataset.cutAudioTool, true);
            });
            tabs.append(tab);
            return tab;
        });

        function selectedTab() { return tabButtons.find(tab => tab.dataset.cutAudioTool === tool); }

        function setTabs() {
            for (const tab of tabButtons) {
                tab.hidden = tab.dataset.cutAudioTool === "lip" && target?.lipSyncAvailable !== true;
                const selected = tab === selectedTab();
                tab.tabIndex = selected ? 0 : -1;
                tab.setAttribute("aria-selected", String(selected));
            }
            body.setAttribute("aria-labelledby", selectedTab().id);
        }

        function mount() {
            notice.textContent = "";
            body.scrollTop = 0;
            if (!target || target.blocked || (!target.id && tool !== "score" && tool !== "sound")) {
                notice.textContent = target?.blocked || "Select a shot in the story sequence.";
                return;
            }
            const result = options.open(tool, target, {
                host: body, origin: selectedTab(), character, select, close, workflow,
                rememberCharacter: id => { character = id; },
                screen: { get player() { return player; }, preview: null, active: () => Boolean(preview) },
            });
            mounted = result !== false && typeof result !== "string";
            if (!mounted) notice.textContent = typeof result === "string" ? result : "This tool is unavailable for the selected shot.";
        }

        function select(next, focus = false) {
            if (panel.hidden || !tabButtons.some(tab => tab.dataset.cutAudioTool === next && !tab.hidden)) return;
            if (next === tool) { if (focus) selectedTab().focus(); return; }
            const keepEditor = mounted && editor.has(tool) && editor.has(next);
            const apply = () => {
                clearPreview();
                if (mounted && !keepEditor) options.close(tool, true);
                tool = next;
                setTabs();
                mount();
                if (focus) selectedTab().focus({preventScroll: true});
            };
            if (!mounted || options.guard(tool, apply, keepEditor) !== false) apply();
        }

        function close({ force = false, focus = true } = {}) {
            if (panel.hidden) return true;
            const apply = () => {
                clearPreview();
                if (mounted) options.close(tool, true);
                mounted = false;
                panel.hidden = true;
                workflow = {};
                host.classList.remove("isAudioStudioOpen");
                options.closed();
                trigger.setAttribute("aria-expanded", "false");
                if (focus) trigger.focus({preventScroll: true});
            };
            if (!force && mounted && options.guard(tool, apply) === false) return false;
            apply();
            return true;
        }

        function update(next) {
            const nextScope = next?.scope || "";
            if (scope !== nextScope) {
                scope = nextScope;
                close({force: true, focus: false});
                character = null;
                tool = "score";
                setTabs();
            }
            const contextChanged = target?.id !== next?.id || target?.blocked !== next?.blocked
                || (tool === "versions" && target?.runId !== next?.runId)
                || (["sound", "lip", "media"].includes(tool) && target?.savedRunId !== next?.savedRunId);
            if (target?.id !== next?.id) character = null;
            target = next;
            panel.classList.toggle("hasRunningVideo", Boolean(next?.videoHandoff?.running));
            setTabs();
            const label = next?.id ? `Shot ${String(next.number).padStart(2, "0")} · ${next.title}` : "";
            if (context.textContent !== label) context.textContent = label;
            if (!panel.hidden && tool === "lip" && target?.lipSyncAvailable !== true) {
                select("score", true);
                return;
            }
            if (panel.hidden || !contextChanged) return;
            clearPreview({restore: false});
            if (mounted) options.close(tool, true);
            mounted = false;
            mount();
        }

        function open(next = selectedTab().hidden ? "score" : tool, savedMix = null) {
            if (savedMix) Object.assign(workflow, {media: "results", mediaMode: "stems", savedMix});
            if (!panel.hidden) { select(next, !options.automatic()); return; }
            if (options.beforeOpen?.() === false) return;
            if (!tabButtons.some(tab => tab.dataset.cutAudioTool === next && !tab.hidden)) return;
            tool = next;
            panel.hidden = false;
            host.classList.add("isAudioStudioOpen");
            trigger.setAttribute("aria-expanded", "true");
            setTabs();
            mount();
            if (!options.keepViewerInView?.()) panel.scrollIntoView({block: "nearest"});
            if (!options.automatic()) selectedTab().focus({preventScroll: true});
        }

        function clearPreview() {}
        trigger.addEventListener("click", () => { if (panel.hidden) open(); else close(); });
        panel.addEventListener("keydown", event => {
            if (event.key === "Escape" && !event.defaultPrevented) {
                event.preventDefault();
                event.stopPropagation();
                close();
            }
        });
        setTabs();
        return {
            update, close, clearPreview, focusTool: open, setPlayer(next) { player = next; },
            returnToLip(kitId) { character = kitId; open("lip"); },
            isOpen: () => !panel.hidden,
            hasPreview: () => Boolean(preview),
            guard: (action, switchingShot = false) => !mounted || options.guard(tool, action, false, switchingShot) !== false,
            destroy() { close({force: true, focus: false}); panel.remove(); },
        };
    }

    window.LumifyCutAudioStudio = Object.freeze({ create });
})();
