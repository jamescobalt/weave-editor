---
layout: layout.njk
title: JSON স্কিমা
---

এই বিভাগটি Weave প্রোজেক্ট ফাইলের কাঠামো বর্ণনা করে।

### প্রোজেক্ট মেটাডেটা

এক্সপোর্ট করা JSON ফাইলের মূল অবজেক্ট।

| Property | Type | Description |
| :--- | :--- | :--- |
| `projectName` | `string` | প্রোজেক্টের নাম। |
| `description` | `string` | অভিজ্ঞতার একটি সংক্ষিপ্ত সারসংক্ষেপ। |
| `accessCode` | `string` | প্রোজেক্ট অ্যাক্সেসের জন্য ঐচ্ছিক পাসওয়ার্ড/কোড। |
| `authors` | `string` | নির্মাতা ক্রেডিট বা স্টুডিওর নাম। |
| `acts` | `Act[]` | প্রাথমিক সংগঠন (Acts > Scenes > Nodes)। |
| `selectedActId` | `string` | ডিফল্টরূপে লোড করার জন্য অ্যাক্টের আইডি। |
| `projectScheduleType` | `string` | 'ব্যবহারকারী দ্বারা শুরু করা', 'নির্দিষ্ট সময়', অথবা 'পুনরাবৃত্তিমূলক'। |
| `projectTimezone` | `string` | নির্দিষ্ট বা পুনরাবৃত্তিমূলক ইভেন্টগুলির জন্য ডিফল্ট IANA টাইমজোন শনাক্তকারী (যেমন, 'America/New_York')। |
| `projectLanguages` | `string[]` | সমর্থিত লোকাল কোডগুলির তালিকা (যেমন, 'en-US', 'es-419')। |
| `projectCCEnabled` | `boolean` | ক্লোজড-ক্যাপশনিং পার্সিং বিশ্বব্যাপী সক্ষম কিনা তা নির্দেশ করে। |
| `projectCharactersEnabled` | `boolean` | VTT ক্যারেক্টার সিমুলেশন মেটাডেটা বিশ্বব্যাপী সক্ষম কিনা তা নির্দেশ করে। |
| `projectCharacters` | `Character[]` | ক্যারেক্টার শনাক্তকারী, ডিরেক্টরি এবং নামগুলির জন্য কনফিগারেশন সংজ্ঞা। |
| `interfaceColors` | `object` | প্লেয়ার UI-এর জন্য গ্লোবাল থিম কনফিগারেশন। |
| `localProjectDirectory` | `string` | OS পাথ যেখানে প্রোজেক্ট ফাইলগুলি স্থানীয়ভাবে সংরক্ষিত থাকে। |
| `projectTypography` | `object` | প্রোজেক্টের জন্য ডিফল্ট ফন্ট ফ্যামিলি এবং ওজন। |
| `schemaVersion` | `string` | টেকনিক্যাল স্কিমা সংস্করণ (যেমন, '2026.05.19')। |
| `version` | `string` | বিল্ড সংস্করণ শনাক্তকারী (YY.MM.DD.HH.mm)। |

### অ্যাক্ট স্কিমা

অ্যাক্টগুলি হল শীর্ষ-স্তরের আখ্যানমূলক অংশ।

| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | অ্যাক্টের জন্য অনন্য শনাক্তকারী। |
| `name` | `string` | অ্যাক্টের প্রদর্শনের নাম। |
| `displayImage` | `string` | অ্যাক্ট ট্রানজিশনের জন্য ব্যাকগ্রাউন্ড ইমেজ। |
| `scenes` | `Scene[]` | এই অ্যাক্টের মধ্যে থাকা ইন্টারেক্টিভ দৃশ্যগুলি। |

### সিন স্কিমা

সিনগুলি আখ্যানমূলক নোডগুলির গ্রুপগুলিকে সংগঠিত করে এবং পরিবেশগত প্রেক্ষাপট সংজ্ঞায়িত করে।

| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | সিনের জন্য অনন্য শনাক্তকারী। |
| `name` | `string` | সিনের প্রদর্শনের নাম। |
| `displayImage` | `string` | ডিফল্ট ব্যাকগ্রাউন্ড মিডিয়া (ছবি/ভিডিও)। |
| `backgroundLoop` | `string` | সিনের জন্য অ্যাম্বিয়েন্ট অডিও ট্র্যাক। |
| `fadeInEnabled` | `boolean` | সিনে প্রবেশ করার সময় ফেড ইন হবে কিনা। |
| `fadeOutEnabled` | `boolean` | সিন থেকে বের হওয়ার সময় ফেড আউট হবে কিনা। |
| `nodes` | `Node[]` | এই সিনের মধ্যে থাকা আখ্যানমূলক ধাপগুলি। |

### নোড স্কিমা

মৌলিক আখ্যানমূলক ইউনিট যা অডিও প্লে করে এবং রাউটিং পরিচালনা করে।

| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | নোডের জন্য অনন্য শনাক্তকারী। |
| `title` | `string` | নোডের জন্য প্রদর্শনের নাম। |
| `code` | `string` | সংক্ষিপ্ত রেফারেন্স কোড (যেমন, A1-01)। |
| `description` | `string` | পরিচালকের নোট বা সিনের বর্ণনা। |
| `duration` | `number` | সেকেন্ডে নোডের মোট সময়কাল। |
| `audioFile` | `string` | ডিফল্ট অডিও ফাইলের পাথ। |
| `audioFileLength` | `number` | সেকেন্ডে অডিও ফাইলের দৈর্ঘ্য। |
| `audioHold` | `number` | অডিও শেষ হওয়ার পর রাউটিংয়ের আগে মিলিসেকেন্ডে বিলম্ব। |
| `backgroundVolume` | `number` | ব্যাকগ্রাউন্ড অডিওর জন্য 0-100 স্কেলিং। |
| `routingType` | `string` | 'নোড অ্যাসাইন করুন', 'বাটন', অথবা 'ভেরিয়েবল'। |
| `routingConfig` | `object` | টাইপ-নির্দিষ্ট কনফিগারেশন (যেমন, বাটন তালিকা)। |
| `audioFiles` | `object` | স্থানীয়কৃত অডিও ফাইল ওভাররাইড (লোকাল-কী: পাথ)। |
| `displayImages`| `object` | স্থানীয়কৃত ইমেজ ওভাররাইড। |

### ইন্টারফেসের রঙ

মোবাইল প্রিভিউতে ভিজ্যুয়াল থিম নিয়ন্ত্রণ করে।

| Property | Default | Purpose |
| :--- | :--- | :--- |
| `background` | `#09090b` | মূল স্ক্রিনের ব্যাকগ্রাউন্ড রঙ। |
| `highlights` | `#00E5FF` | প্রোগ্রেস বার এবং সক্রিয় অবস্থা। |
| `headings` | `#FFFFFF` | শিরোনাম এবং গুরুত্বপূর্ণ লেখার রঙ। |
| `text` | `#A1A1AA` | সেকেন্ডারি লেখা এবং স্ট্যাটাস তথ্য। |

### গ্লোবাল বাটন স্টাইলিং

অভিজ্ঞতার সমস্ত পছন্দের বাটনের জন্য শেয়ার করা স্টাইল।

| Property | Type | Default |
| :--- | :--- | :--- |
| `bgHex` | `string` | ব্যাকগ্রাউন্ড রঙ। |
| `labelHex` | `string` | লেখার রঙ। |
| `borderHex` | `string` | বর্ডারের রঙ। |
| `borderWidth` | `number` | পিক্সেলে প্রস্থ। |
| `borderRadius` | `number` | পিক্সেলে কোণার ব্যাসার্ধ। |
| `padding` | `string` | CSS প্যাডিং মান (যেমন, "16px 24px")। |
| `fontSize` | `string` | ফন্টের আকার (যেমন, "14px")। |

### সংস্করণ ইতিহাস

<details open>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.28.04.15')">Schema v26.05.28.04.15 (সর্বশেষ)</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.28.04.15')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
পুনরাবৃত্তিমূলক বা নির্দিষ্ট সময়সূচী ব্যবহার করে এমন অভিজ্ঞতাগুলির জন্য কাস্টম IANA টাইমজোন (যেমন America/New_York) বজায় রাখতে `projectTimezone` রুট প্রপার্টি চালু করা হয়েছে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.11.17')">Schema v26.05.26.11.17</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.11.17')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`waitForUserInput` রাউটিং কনফিগারেশন প্যারামিটার চালু করা হয়েছে, যা লেখকদের নোড এক্সিকিউশন অনির্দিষ্টকালের জন্য বিরতি দিতে সক্ষম করে যতক্ষণ না সুস্পষ্ট ব্যবহারকারীর মিথস্ক্রিয়া ক্রমটি সমাধান করে, এমনকি যদি প্রাথমিক মিডিয়া অ্যাসেট স্ট্রিমিং শেষ করে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.05.05')">Schema v26.05.26.05.05</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.05.05')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
ইমেজ ক্যাপচার প্রায়োরিটাইজেশন, JPEG কম্প্রেশন অ্যালগরিদম এবং আউটপুট পিক্সেল জ্যামিতি আকারের জন্য প্যারামিটারগুলি পরিচালনা করতে রুট কনফিগারেশনে `projectPhotoConfig` চালু করা হয়েছে। একটি নতুন `routingType: 'Photo'` প্রচার করা হয়েছে যা ক্যামেরা স্টেটগুলি নির্দেশ করতে এবং ক্যাপচারের পরে ব্যবহারকারীদের এগিয়ে নিয়ে যেতে সক্ষম। পূর্ববর্তী ক্যাপচার করা ছবিগুলিকে টার্গেট সিনে আঁকার জন্য ডাউনস্ট্রিম নোডগুলিতে `displayRecentNodePhotoId` রেফারেন্স ব্যবহার করে ডাইনামিক ডিসপ্লে সারফেসের বিকল্প যুক্ত করা হয়েছে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.24.18.01')">Schema v26.05.24.18.01</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.24.18.01')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
বিশ্বব্যাপী `projectBarcodes` চালু করা হয়েছে, নোড `routingType` অ্যারেতে `Barcode` যুক্ত করা হয়েছে এবং বারকোড রাউটিং সীমাবদ্ধতা যুক্ত করা হয়েছে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.23.07.54')">Schema v26.05.23.07.54</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.23.07.54')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`prelude` স্ট্যান্ডার্ড অ্যাক্ট কনফিগারেশন চালু করা হয়েছে এবং নোড `routingType` অ্যারেতে `Wait for Scheduled Run` যুক্ত করা হয়েছে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.22.04.10')">Schema v26.05.22.04.10</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.22.04.10')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
শারীরিক ইনস্টলেশনগুলির জন্য টেলিমেট্রি ম্যাপিং (`projectGeofences`, `projectIBeacons`, `projectIBeaconUUID`) চালু করা হয়েছে এবং জিওফেন্স ও আইবিকন মূল্যায়ন স্টেটগুলিকে আনুষ্ঠানিকভাবে সমর্থন করার জন্য নোড সংজ্ঞা প্রসারিত করা হয়েছে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.26')">Schema v26.05.20.05.26</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.26')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
প্রোজেক্ট-স্তরের ক্লোজড ক্যাপশনিং সমর্থন (`projectCCEnabled`) এবং নোড-স্তরের অডিও VTT ফাইল রেফারেন্স (`audioVttFile`, `audioVttFiles`) চালু করা হয়েছে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.15')">Schema v26.05.20.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.15')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
ইন্টারফেস `headings`-এর জন্য ডেডিকেটেড স্টাইল ম্যাপিং চালু করতে `projectTypography` স্কিমা প্রসারিত করা হয়েছে, সম্পূর্ণ ব্যাকওয়ার্ড সামঞ্জস্য বজায় রেখে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.03.34')">Schema v26.05.20.03.34</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.03.34')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`localProjectDirectory` এবং `projectTypography` সেটিংস চালু করা হয়েছে। এই আপডেট এডিটরকে প্রোজেক্ট অ্যাসেটগুলির ফিজিক্যাল স্টোরেজ পাথ ট্র্যাক করতে সক্ষম করে এবং অভিজ্ঞতার জুড়ে ব্যবহৃত ফন্ট ফ্যামিলি ও ওজনগুলির উপর সূক্ষ্ম নিয়ন্ত্রণ প্রদান করে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.05.15')">Schema v26.05.19.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.05.15')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
`End` রাউটিং টাইপ চালু করা হয়েছে। `End` বিকল্পটি অভিজ্ঞতার প্রবাহ বন্ধ করে দেয়, পরবর্তী কোনো নোডকে এক্সিকিউট হতে বাধা দেয়।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.03.45')">Schema v26.05.19.03.45</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.03.45')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
বর্ধিত স্টেট ম্যানেজমেন্ট। "Assign Node" ইভেন্টগুলির জন্য `routingConfig`-এর মধ্যে `variableName` এবং `variableValue` ফিল্ডগুলি চালু করা হয়েছে, যা নোডগুলিকে টার্গেট সিনে স্থানান্তরিত হওয়ার সময় গ্লোবাল ভেরিয়েবল সেট করতে সক্ষম করে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.18.05.42')">Schema v26.05.18.05.42</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.18.05.42')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
সরলীকৃত রাউটিং মডেল। আরও ফোকাসড এবং নির্ভরযোগ্য ওয়ার্কফ্লো বজায় রাখার জন্য পরীক্ষামূলক 'Link to External' এবং 'End Sequence' টাইপগুলি সরানো হয়েছে। প্রতিটি নোডকে এখন স্পষ্টভাবে অন্য নোডে নিয়ে যেতে হবে অথবা বাটনগুলির মাধ্যমে ব্যবহারকারীর মিথস্ক্রিয়ার জন্য অপেক্ষা করতে হবে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.19')">Schema v2026.05.19</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.19')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
ইনলাইন স্কিমা সংজ্ঞা। কোর JSON স্কিমা (`/public/schemas/`) `$defs` এবং `$ref` ব্যবহার না করে একটি ইনলাইন, সম্পূর্ণ নেস্টেড সংজ্ঞা (Acts > Scenes > Nodes) প্রদান করার জন্য রিফ্যাক্টর করা হয়েছে। এটি স্কিমা সিনট্যাক্সকে তার ধারণাগত শ্রেণিবিন্যাসের সাথে আরও ঘনিষ্ঠভাবে সারিবদ্ধ করে, সহজ পার্সিং এবং বৈধতা ওয়ার্কফ্লোর জন্য বিমূর্ততা সরিয়ে দেয়।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.18')">Schema v2026.05.18</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.18')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
সম্পূর্ণ নেস্টেড শ্রেণিবিন্যাসে প্রধান স্থাপত্যগত পরিবর্তন। আখ্যানমূলক নোডগুলি এখন সরাসরি সিনগুলির মধ্যে থাকে, যা অ্যাক্টগুলির মধ্যে থাকে। এটি সম্পর্কীয় অখণ্ডতা বজায় রাখে এবং জটিল প্রোজেক্টগুলির জন্য পার্সিংকে সরল করে।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.2.0')">Schema v1.2.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.2.0')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
নোড ডিসপ্লে মিডিয়া এবং নোডবাটন লেবেলগুলির জন্য বহু-ভাষা সমর্থন (স্থানীয়করণ) প্রসারিত করা হয়েছে। স্থানীয়কৃত অ্যাসেটগুলি অনুপস্থিত থাকলে ডিফল্ট ভাষায় ফলব্যাক লজিক অন্তর্ভুক্ত।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.1.0')">v1.1.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.1.0')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
প্রোজেক্ট ব্যাকআপ মেটাডেটা (`interfaceColors`, `projectButtonStyling`, `projectIcon`) এবং ডাইনামিক আখ্যানমূলক রাউটিং টাইপগুলির জন্য সমর্থন যুক্ত করা হয়েছে। পুরোনো সংস্করণগুলি থেকে স্বয়ংক্রিয় আপগ্রেড পাথ অন্তর্ভুক্ত।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.0.0')">v1.0.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.0.0')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
ইন্টিগ্রেটেড হেল্প সাইট সমর্থন, কাস্টম বাটন স্টাইলিং কনফিগারেশন এবং ডাইনামিক ভেরিয়েবল-ভিত্তিক রাউটিং ম্যাপিং সহ প্রাথমিক উৎপাদন-প্রস্তুত স্কিমা।
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('0.8.0')">v0.8.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('0.8.0')" title="JSON স্কিমা প্রিভিউ করুন">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
শর্তসাপেক্ষ আখ্যানমূলক প্রবাহের জন্য `routingType: 'Variable'` এবং `variableMappings` কনফিগারেশন চালু করা হয়েছে।
</details>