"use strict";
/*
 * Asset management and licensing framework.
 * Nothing licensed (e.g. Makaton) can be shown to children unless the register
 * records written permission, licence terms that allow free distribution,
 * the region, and specialist approval. See docs/MAKATON_INTEGRATION_PLAN.md.
 */
var LS;
(function (LS) {
    LS.ASSET_REGISTER = [
        {
            id: "asset-ui-original", title: "LittleSteps UI, logo, Pip mascot, world map, faces, shapes (SVG/CSS)",
            kind: "ui", system: "original", source: "Created for this project (src/ui)", copyrightOwner: "TitanTech (Pty) Ltd",
            licence: "Proprietary — owned by TitanTech", distribution: "allowed-free", regions: ["*"], writtenPermission: true,
            permissionRef: "Owner", attribution: "None required", review: "internal-review", specialistApproved: false, specialistName: ""
        },
        {
            id: "asset-emoji-system", title: "Emoji pictures (rendered by the device's own font)",
            kind: "font", system: "system-font", source: "Operating-system emoji font; no image files are bundled", copyrightOwner: "Device font vendor (Apple, Google, Microsoft, etc.)",
            licence: "Rendered as text by the user's device; not redistributed", distribution: "allowed-free", regions: ["*"], writtenPermission: false,
            permissionRef: "N/A — not redistributed", attribution: "None", review: "internal-review", specialistApproved: false, specialistName: ""
        },
        {
            id: "asset-speech-system", title: "Spoken words (device text-to-speech)",
            kind: "audio", system: "system-font", source: "Web Speech API voice installed on the device", copyrightOwner: "Device voice vendor",
            licence: "Generated on device; not redistributed", distribution: "allowed-free", regions: ["*"], writtenPermission: false,
            permissionRef: "N/A", attribution: "None", review: "internal-review", specialistApproved: false, specialistName: ""
        },
        {
            id: "asset-story-pip", title: "Story: Pip Finds a Friend (text)",
            kind: "text", system: "original", source: "Written for this project", copyrightOwner: "TitanTech (Pty) Ltd",
            licence: "Proprietary — owned by TitanTech", distribution: "allowed-free", regions: ["*"], writtenPermission: true,
            permissionRef: "Owner", attribution: "None", review: "draft", specialistApproved: false, specialistName: ""
        },
        {
            id: "asset-makaton-placeholder", title: "Makaton symbols and sign videos (NOT YET LICENSED)",
            kind: "sign-video", system: "makaton", source: "Awaiting agreement with The Makaton Charity", copyrightOwner: "The Makaton Charity",
            licence: "None", distribution: "none", regions: [], writtenPermission: false,
            permissionRef: "", attribution: "To be agreed", review: "draft", specialistApproved: false, specialistName: ""
        }
    ];
    /** The single gate every licensed asset must pass before children can see it. */
    function canPublish(a, region) {
        const problems = [];
        if (a.system === "original") {
            if (a.copyrightOwner.indexOf("TitanTech") === -1)
                problems.push("Original asset must be owned by TitanTech");
        }
        else if (a.system === "system-font") {
            // rendered by the device; nothing redistributed
        }
        else {
            if (!a.writtenPermission || !a.permissionRef)
                problems.push("No written permission recorded");
            if (a.distribution !== "allowed-free")
                problems.push("Licence does not allow free distribution");
            if (!(a.regions.indexOf("*") >= 0 || a.regions.indexOf(region) >= 0))
                problems.push(`Not licensed for region ${region}`);
            if (!a.specialistApproved || !a.specialistName)
                problems.push("No specialist approval recorded");
            if (a.review !== "approved")
                problems.push("Review not complete");
            if (!a.attribution || a.attribution === "To be agreed")
                problems.push("Attribution not agreed");
        }
        return { ok: problems.length === 0, problems };
    }
    LS.canPublish = canPublish;
    function publishableAssets(region) {
        return LS.ASSET_REGISTER.filter(a => canPublish(a, region).ok);
    }
    LS.publishableAssets = publishableAssets;
})(LS || (LS = {}));
