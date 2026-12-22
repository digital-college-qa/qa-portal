/* Small illustrations for the lesson catalog. Shared paints live once in the catalog. */
(() => {
  'use strict';
  const colors = {
    edge: ['8456df','472298'], face: ['d9ccff','af8afc','8550e6'],
    paper: ['ffffff','e1d9ff'], ink: ['a287f7','623bcc'],
    shine: ['ffffff','c4acff'], deep: ['8060da','3d238a']
  };
  const paints = Object.entries(colors).map(([key, stops]) =>
    `<linearGradient id="ln-art-${key}" x1="12%" y1="0%" x2="82%" y2="100%">
      ${stops.map((c,i) => `<stop offset="${i / (stops.length - 1)}" stop-color="#${c}"/>`).join('')}
    </linearGradient>`).join('');
  const defs = `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
    <defs>${paints}</defs></svg>`;
  const browser = `<g transform="matrix(1 -.15 0 1 16 29)">
    <rect x="5" y="5" width="93" height="70" rx="10" fill="url(#edge)"/>
    <rect width="93" height="70" rx="10" fill="url(#face)"/>
    <path d="M2 12V9Q2 2 10 2H83" stroke="white" stroke-width="2" opacity=".8"/>
    <path d="M5 19H88V60Q88 65 83 65H10Q5 65 5 60Z" fill="url(#paper)"/>
    <path d="M11 10h.1m9 0h.1m9 0h.1" stroke="white" stroke-width="5"/>
  </g>`;
  const lens = `<path d="M95 77l25 24" stroke="#4c2b9a" stroke-width="15"/>
    <path d="M95 74l25 23" stroke="url(#face)" stroke-width="13"/>
    <path d="M102 77l18 17" stroke="#f6efff" stroke-width="3"/>
    <circle cx="80" cy="61" r="26" fill="#e5dcff" stroke="#5f35ac" stroke-width="8"/>
    <circle cx="78" cy="57" r="26" fill="url(#paper)" fill-opacity=".63" stroke="url(#face)" stroke-width="8"/>
    <path d="M64 51q4-10 15-10" stroke="white" stroke-width="5"/>
    <path d="M71 68l16-16M79 70l9-9" stroke="white" stroke-width="3" opacity=".72"/>`;
  const robot = `<g transform="rotate(-8 68 55)">
    <path d="M63 15v20" stroke="#8a64de" stroke-width="6"/>
    <circle cx="63" cy="13" r="8" fill="url(#face)"/>
    <path d="M17 54v14m96-14v14" stroke="url(#deep)" stroke-width="14"/>
    <rect x="22" y="33" width="90" height="62" rx="22" fill="url(#edge)"/>
    <rect x="18" y="27" width="90" height="62" rx="22" fill="url(#paper)" stroke="#c2aaff" stroke-width="2"/>
    <rect x="28" y="38" width="70" height="40" rx="16" fill="url(#deep)"/>
    <path d="M45 54v7m35-7v7m-24 4q6 6 13 0" stroke="white" stroke-width="5"/>
  </g>`;
  const scenes = {
    1: `<g>
      <path d="M18 63L61 40L122 61V75L79 103Q76 106 70 104L19 82Q12 79 14 70Q14 65 18 63Z" fill="url(#edge)"/>
      <path d="M76 90L121 63V73L77 101Q74 95 76 90Z" fill="url(#shine)"/>
      <path d="M16 65L71 89Q75 91 80 88L120 62L63 41Z" fill="url(#face)" stroke="#d2c2ff" stroke-width="2"/>
      <path d="M24 46L66 25L126 45V59L85 86Q81 89 76 87L25 66Q18 63 20 54Q20 49 24 46Z" fill="url(#ink)"/>
      <path d="M82 73L125 47V57L83 84Q80 78 82 73Z" fill="url(#paper)"/>
      <path d="M22 49L77 72Q81 74 86 71L125 46L68 25Z" fill="url(#shine)" stroke="#fff" stroke-width="1.5"/>
      <path d="M17 32L58 11L119 30V44L78 71Q74 74 69 72L18 51Q11 48 13 39Q13 34 17 32Z" fill="url(#ink)"/>
      <path d="M75 58L118 32V42L76 69Q73 63 75 58Z" fill="url(#paper)"/>
      <path d="M16 35L57 11Q60 9 64 10L117 28Q122 30 118 33L78 58Q75 60 70 58Z" fill="url(#face)" stroke="#eadaff" stroke-width="2"/>
      <path d="M48 29L81 41M59 27L84 36" stroke="white" stroke-width="3.6"/>
      <path d="M24 43L60 58M31 58L66 72M25 75L60 90" stroke="#c7afff" stroke-width="2.3"/>
      <path d="M95 50L107 43V64L101 62L95 71Z" fill="#b79afe" stroke="#8051d3" stroke-width="1.4"/>
    </g>`,
    2: `<g transform="rotate(-10 70 60)">
      <rect x="38" y="21" width="74" height="83" rx="11" fill="url(#edge)"/>
      <rect x="31" y="16" width="76" height="84" rx="11" fill="url(#face)" stroke="#d6caff" stroke-width="2"/>
      <rect x="38" y="23" width="62" height="69" rx="5" fill="url(#paper)"/>
      <path d="M52 21Q52 17 60 17Q60 8 69 8Q78 8 78 17Q86 17 86 21V28H52Z" fill="url(#ink)" stroke="#efeaff" stroke-width="2"/>
      <circle cx="69" cy="16" r="3.5" fill="white"/>
      <path d="M48 41L52 45L59 36M48 60L52 64L59 55M48 79L52 83L59 74" stroke="#825ae0" stroke-width="5"/>
      <path d="M68 41H91M68 60H88M68 79H92" stroke="#ad90f1" stroke-width="4.5"/>
      <path d="M34 73V27Q34 19 44 19H48M90 19H96Q103 19 104 26" stroke="white" stroke-width="2"/>
    </g>`,
    3: `<g transform="rotate(-9 69 60)">
      <rect x="31" y="18" width="76" height="86" rx="10" fill="url(#edge)" transform="rotate(19 69 60)"/>
      <rect x="29" y="13" width="75" height="86" rx="10" fill="url(#face)" transform="rotate(19 69 60)"/>
      <rect x="28" y="19" width="74" height="82" rx="9" fill="url(#ink)"/>
      <rect x="24" y="14" width="74" height="82" rx="9" fill="url(#paper)" stroke="white" stroke-width="2"/>
      <path d="M41 34V75" stroke="#bba6fb" stroke-width="4"/>
      <path d="M41 34H42M41 54H42M41 74H42" stroke="#855be0" stroke-width="11"/>
      <path d="M56 34H84M56 54H75M56 74H65" stroke="#ac8cf3" stroke-width="5"/>
      <circle cx="96" cy="84" r="23" fill="url(#deep)"/>
      <circle cx="94" cy="80" r="22" fill="url(#ink)" stroke="#dcc7ff" stroke-width="2"/>
      <path d="M88 69L105 80L88 91Z" fill="white" stroke="white" stroke-width="2"/>
      <path d="M77 72Q83 60 96 61" stroke="#cdb7fc" stroke-width="2"/>
    </g>`,
    4: `<g transform="rotate(-9 69 61)">
      <path d="M30 31Q30 20 40 20H83L105 44V97Q105 106 96 106H40Q30 106 30 96Z" fill="url(#edge)"/>
      <path d="M24 25Q24 15 34 15H79L100 37V92Q100 101 90 101H34Q24 101 24 91Z" fill="url(#paper)" stroke="#fff" stroke-width="1.6"/>
      <path d="M78 15V29Q78 38 87 38H101Z" fill="url(#face)"/>
      <path d="M37 31H62M37 44H73M37 57H54M37 70H47" stroke="#b79dee" stroke-width="5"/>
      <g transform="rotate(18 88 72)">
        <path d="M79 56L73 47M97 56L104 47M70 68L60 61M106 68L116 61M69 76H57M107 76H119M71 85L62 94M105 85L114 94" stroke="#5932ae" stroke-width="6"/>
        <ellipse cx="88" cy="63" rx="15" ry="13" fill="url(#deep)"/>
        <rect x="67" y="64" width="43" height="37" rx="17" fill="url(#deep)"/>
        <path d="M68 66Q88 62 108 66V78C108 104 68 104 68 78Z" fill="url(#face)" stroke="#ede6ff" stroke-width="2"/>
        <path d="M88 65V97" stroke="#5c37b4" stroke-width="4"/>
        <path d="M75 72V77" stroke="white" stroke-width="4"/>
      </g>
    </g>`,
    5: `<g>
      <g transform="rotate(14 91 43)">
        <ellipse cx="95" cy="44" rx="30" ry="33" fill="url(#edge)"/>
        <ellipse cx="90" cy="42" rx="30" ry="32" fill="url(#face)" stroke="#dccaff" stroke-width="2"/>
        <path d="M64 37Q68 15 90 14" stroke="white" stroke-width="2.6"/>
        <path d="M80 34L100 54M80 54L100 34" stroke="#8154ce" stroke-width="8"/>
        <path d="M79 31L99 51M79 51L99 31" stroke="white" stroke-width="7.5"/>
      </g>
      <g transform="rotate(-12 51 70)">
        <ellipse cx="56" cy="73" rx="34" ry="35" fill="url(#deep)"/>
        <ellipse cx="51" cy="69" rx="34" ry="35" fill="url(#ink)" stroke="#e4d6ff" stroke-width="2.5"/>
        <path d="M23 60Q33 34 59 40" stroke="#d3c0ff" stroke-width="2.7"/>
        <path d="M35 71L48 84L71 60" stroke="#5e32ae" stroke-width="10"/>
        <path d="M34 68L47 81L70 57" stroke="white" stroke-width="9"/>
      </g>
    </g>`,
    6: `<g>
      <g transform="rotate(-44 70 60)">
        <rect x="54" y="10" width="32" height="104" rx="6" fill="url(#deep)"/>
        <rect x="54" y="6" width="32" height="103" rx="6" fill="url(#face)" stroke="#efe9ff" stroke-width="2.2"/>
        <circle cx="70" cy="18" r="5" fill="#673bb7" stroke="#d8ceff" stroke-width="2"/>
        <path d="M55 32H70M55 43H64M55 54H70M55 65H64M55 76H70M55 87H64M55 98H70" stroke="#6c42bd" stroke-width="3.5"/>
        <path d="M82 12V102" stroke="#f5ebff" stroke-width="2" opacity=".75"/>
      </g>
      <g transform="rotate(43 70 60)">
        <path d="M60 20Q60 11 69 11H77Q85 11 85 21V96L72 115L60 96Z" fill="url(#edge)"/>
        <path d="M57 28V91L69 112L82 91V28Z" fill="url(#paper)" stroke="#e9dcff" stroke-width="1.5"/>
        <path d="M57 29H82V91L75 87L69 91L63 87L57 91Z" fill="url(#ink)"/>
        <path d="M65 30V88L70 91L75 88V30Z" fill="url(#face)"/>
        <path d="M57 23V16Q57 8 65 8H74Q82 8 82 16V23Z" fill="url(#face)" stroke="#e7dbff" stroke-width="1.5"/>
        <path d="M57 23H82V30H57Z" fill="url(#shine)"/>
        <path d="M64 103H75L69 112Z" fill="#533098"/>
        <path d="M61 35V82M62 16Q62 12 67 12" stroke="#ede4ff" stroke-width="2.4"/>
      </g>
    </g>`,
    7: `<g transform="matrix(1 -.14 0 1 15 29)">
      <rect x="4" y="4" width="97" height="72" rx="10" fill="url(#edge)"/>
      <rect width="97" height="72" rx="10" fill="url(#face)" stroke="#e7dcff" stroke-width="2"/>
      <path d="M11 10H11.5M21 10H21.5M31 10H31.5" stroke="white" stroke-width="5"/>
      <rect x="6" y="19" width="85" height="47" rx="5" fill="url(#paper)"/>
      <rect x="12" y="25" width="20" height="35" rx="3" fill="url(#ink)"/>
      <rect x="38" y="25" width="45" height="18" rx="3" fill="url(#face)"/>
      <path d="M40 50H65M40 58H56" stroke="#b39bed" stroke-width="4"/>
      <g transform="translate(69 29) rotate(12 21 30)">
        <rect x="4" y="3" width="39" height="63" rx="8" fill="url(#edge)"/>
        <rect width="39" height="63" rx="8" fill="url(#ink)" stroke="#e8deff" stroke-width="2"/>
        <rect x="5" y="6" width="29" height="45" rx="4" fill="url(#paper)"/>
        <path d="M10 14H29V29H10Z" fill="url(#face)"/>
        <path d="M12 35H27M12 42H21M15 57H24" stroke="#c3aaff" stroke-width="3.4"/>
      </g>
    </g>`,
    8: `<g transform="rotate(-12 70 60)">
      <path d="M25 65A45 45 0 0 1 102 32L111 24L115 54L85 51L93 42A32 32 0 0 0 38 65Z" fill="url(#deep)"/>
      <path d="M25 60A45 45 0 0 1 102 27L111 19L115 49L85 46L93 37A32 32 0 0 0 38 60Z" fill="url(#face)" stroke="#e4d9ff" stroke-width="1.7"/>
      <path d="M115 63A45 45 0 0 1 38 96L29 104L25 74L55 77L47 86A32 32 0 0 0 102 63Z" fill="url(#deep)"/>
      <path d="M115 58A45 45 0 0 1 38 91L29 99L25 69L55 72L47 81A32 32 0 0 0 102 58Z" fill="url(#ink)" stroke="#dcc9ff" stroke-width="1.7"/>
      <path d="M31 43Q46 12 81 19M82 99Q99 93 107 78" stroke="#f2eaff" stroke-width="2.4"/>
      <path d="M64 47L59 40M76 47L81 40M57 56L50 51M83 56L90 51M56 63H48M84 63H92M56 71L50 77M84 71L90 77" stroke="#d1bfff" stroke-width="5"/>
      <ellipse cx="70" cy="50" rx="11" ry="9" fill="url(#shine)"/>
      <rect x="54" y="53" width="32" height="30" rx="14" fill="url(#deep)"/>
      <path d="M55 55H85V65C85 85 55 85 55 65Z" fill="url(#paper)" stroke="#c3aafa" stroke-width="2"/>
      <path d="M70 56V79" stroke="#8753d7" stroke-width="3.5"/>
    </g>`,
    9: `${browser}
      <path d="M34 61l27-4M34 72l23-4M34 82l36-6" stroke="#a98bec" stroke-width="6"/>${lens}`,
    10: `<g transform="rotate(-7 70 60)">
      <path d="M15 54 118 20Q126 17 123 26L99 102Q97 108 90 103L62 82 43 96 40 71Z" fill="url(#deep)"/>
      <path d="M12 50 116 14Q122 12 121 18L96 96Q95 101 89 97L54 70 41 65 12 55Q6 53 12 50Z" fill="url(#face)"/>
      <path d="M12 50 116 14 41 66 12 55Z" fill="url(#paper)"/>
      <path d="M41 65 116 14 54 70 43 93Z" fill="url(#ink)"/>
      <path d="M54 70 43 93 65 78Z" fill="#bea1fd"/>
      <path d="M55 70 117 16M89 94l-27-21" stroke="white" opacity=".72" stroke-width="2"/>
      <path d="M13 84l13-10M21 97l12-10" stroke="#c4a6ff" stroke-width="5"/>
    </g>`,
    11: `<g transform="rotate(-11 70 61)">
      <path d="M17 38H83V20L119 51 83 76V58H17Z" fill="url(#edge)" stroke="#6740bc" stroke-width="5"/>
      <path d="M15 32H82V15L118 45 82 69V52H15Z" fill="url(#face)" stroke="url(#shine)" stroke-width="3"/>
      <path d="M22 38H77" stroke="white" stroke-width="3" opacity=".7"/>
      <path d="M120 72H54V57L17 83 54 112V95H120Z" fill="url(#edge)" stroke="#6a45bf" stroke-width="5"/>
      <path d="M118 66H52V50L15 76 52 104V88H118Z" fill="url(#paper)" stroke="#be9ffb" stroke-width="3"/>
      <path d="M60 72H110" stroke="white" stroke-width="4"/>
    </g>`,
    12: `<g transform="matrix(1 -.15 0 1 19 27)">
      <rect x="5" y="6" width="96" height="78" rx="13" fill="url(#edge)"/>
      <rect width="96" height="78" rx="13" fill="url(#face)" stroke="url(#shine)" stroke-width="2"/>
      <path d="M16 20H80M16 40H80M16 60H80" stroke="#7041c8" stroke-width="7"/>
      <path d="M16 18H80M16 38H80M16 58H80" stroke="#dfceff" stroke-width="4"/>
      <g fill="url(#deep)"><circle cx="35" cy="22" r="10"/><circle cx="66" cy="42" r="10"/><circle cx="45" cy="62" r="10"/></g>
      <g fill="url(#paper)"><circle cx="33" cy="18" r="10"/><circle cx="64" cy="38" r="10"/><circle cx="43" cy="58" r="10"/></g>
    </g>`,
    13: `${browser}
      <path d="M44 56l-11 10 11 6M56 65l9-17" stroke="#9168eb" stroke-width="5"/>
      <path d="M69 52q18 1 30-11 9 8 26 10l-1 20q-1 23-25 35-30-10-30-37Z" fill="url(#deep)"/>
      <path d="M65 47q18 1 30-11 9 8 26 10l-1 20q-1 23-25 35-30-10-30-37Z" fill="url(#face)" stroke="url(#shine)" stroke-width="3"/>
      <path d="M80 66l10 10 18-20" stroke="white" stroke-width="7"/>`,
    14: `${browser}
      <path d="M30 55l10 6-10 10M46 68l14-2" stroke="#8254db" stroke-width="5"/>
      <circle cx="94" cy="75" r="31" fill="url(#edge)"/>
      <circle cx="91" cy="70" r="31" fill="url(#face)" stroke="url(#shine)" stroke-width="3"/>
      <path d="M84 58v26l21-14Z" fill="white" stroke="white" stroke-width="4"/>`,
    15: `${robot}
      <g transform="rotate(9 99 80)">
        <rect x="82" y="55" width="42" height="50" rx="7" fill="url(#edge)"/>
        <rect x="79" y="51" width="42" height="50" rx="7" fill="url(#paper)" stroke="#c2a0ff" stroke-width="2"/>
        <path d="M88 64h23M88 73h14M88 84l6 5 13-11" stroke="#966be5" stroke-width="4"/>
      </g>`,
    16: `${robot}
      <g transform="rotate(8 98 87)">
        <rect x="68" y="67" width="62" height="40" rx="10" fill="url(#deep)"/>
        <rect x="65" y="63" width="62" height="40" rx="10" fill="url(#face)" stroke="url(#paper)" stroke-width="2"/>
        <path d="M83 76l-8 7 8 7m25-14 8 7-8 7m-9-17-7 20" stroke="white" stroke-width="5"/>
      </g>`,
    17: `<g transform="rotate(-14 48 56)">
      <rect x="23" y="20" width="68" height="83" rx="11" fill="url(#edge)"/>
      <rect x="18" y="15" width="68" height="83" rx="11" fill="url(#paper)" stroke="#c6b3ff" stroke-width="2"/>
      <path d="M32 33h37M32 47h21M32 61h28M32 75h22" stroke="#b69af4" stroke-width="6"/>
      </g>${lens}<path d="M69 49l17 17m0-17L69 66" stroke="#7444cf" stroke-width="7"/>`,
    18: `<g transform="rotate(10 70 55)">
      <path d="M70 10v18M97 29l7-9" stroke="url(#deep)" stroke-width="10"/>
      <rect x="54" y="4" width="32" height="13" rx="6" fill="url(#face)"/>
      <circle cx="73" cy="65" r="44" fill="url(#edge)"/>
      <circle cx="68" cy="61" r="44" fill="url(#face)" stroke="url(#paper)" stroke-width="2"/>
      <circle cx="68" cy="61" r="35" fill="url(#paper)" stroke="#9667da" stroke-width="2"/>
      <path d="M68 30a31 31 0 0 1 31 31H68Z" fill="#cab1ff"/>
      <path d="M68 38v23l18 10" stroke="#7044c1" stroke-width="6"/>
      <circle cx="68" cy="61" r="5" fill="url(#deep)"/>
    </g>`,
    19: `<g transform="rotate(-10 70 60)">
      <path d="M52 39H99Q117 39 117 57V72Q117 82 108 87L111 103 86 91H54Q39 91 39 75V55Z" fill="url(#deep)"/>
      <path d="M49 35H97Q114 35 114 53V68Q114 78 105 82L108 97 83 86H51Q36 86 36 70V51Z" fill="url(#paper)"/>
      <path d="M92 70H103M75 78H98" stroke="#bca5fd" stroke-width="4"/>
      <path d="M36 22H78Q97 22 97 40V57Q97 75 78 75H58L31 91 34 74Q20 71 20 56V40Q20 22 36 22Z" fill="url(#edge)"/>
      <path d="M33 16H75Q93 16 93 34V52Q93 70 75 70H54L28 85 31 69Q16 66 16 51V34Q16 16 33 16Z" fill="url(#face)"/>
      <path d="M18 46V34Q18 18 33 18H75Q86 18 89 26" stroke="white" stroke-width="2.4" opacity=".76"/>
      <path d="M22 57Q24 63 34 64M56 67H76" stroke="#d6c2ff" stroke-width="2"/>
      <path d="M52 23Q54 40 71 43Q54 46 52 63Q49 46 32 43Q49 40 52 23ZM74 23Q75 30 82 31Q75 32 74 39Q73 32 66 31Q73 30 74 23Z" fill="white"/>
    </g>`,
    20: `<g transform="rotate(12 70 60)">
      <circle cx="69" cy="60" r="44" fill="url(#edge)"/>
      <circle cx="65" cy="55" r="44" fill="url(#face)"/>
      <path d="M23 54A42 42 0 0 1 95 26" stroke="#f7f3ff" stroke-width="2.6"/>
      <circle cx="65" cy="55" r="35" fill="url(#paper)" stroke="#8251db" stroke-width="2"/>
      <path d="M65 24V29M65 81V86M34 55H39M91 55H96M43 33L46 36M84 74L87 77M43 77L46 74M84 36L87 33" stroke="#a78bef" stroke-width="4"/>
      <g transform="rotate(25 65 55)">
        <path d="M67 26 79 57 67 89 55 57Z" fill="#452191" opacity=".25"/>
        <path d="M65 23 77 55 65 87 53 55Z" fill="url(#face)"/>
        <path d="M53 55 65 23 77 55Z" fill="url(#edge)"/>
        <path d="M65 23V55H53Z" fill="#a380fb"/>
        <path d="M53 55H65V87Z" fill="#d7c8ff"/>
      </g>
      <circle cx="65" cy="55" r="6" fill="#fff" stroke="#7c50d7" stroke-width="2.5"/>
    </g>`,
    21: `<g transform="matrix(1 -.13 0 1 0 10)">
      <path d="M73 42V57M32 78V62Q32 57 37 57H109Q114 57 114 62V78M73 57V78" stroke="#5a35ad" stroke-width="8"/>
      <path d="M71 39V54M30 75V59Q30 54 35 54H107Q112 54 112 59V75M71 54V75" stroke="#c6adff" stroke-width="6"/>
      <path d="M31 59Q31 53 35 53H107" stroke="#f2ebff" stroke-width="1.7"/>
      <rect x="49" y="16" width="48" height="31" rx="8" fill="url(#edge)"/>
      <rect x="46" y="12" width="48" height="31" rx="8" fill="url(#face)"/>
      <path d="M49 25V20Q49 14 55 14H84" stroke="#f8f3ff" stroke-width="2"/>
      <path d="M58 28 70 19 82 28H79V37H73V31H67V37H61V28Z" fill="white"/>
      <g fill="url(#edge)"><rect x="17" y="73" width="31" height="25" rx="6"/><rect x="58" y="73" width="31" height="25" rx="6"/><rect x="99" y="73" width="31" height="25" rx="6"/></g>
      <g fill="url(#shine)"><rect x="14" y="69" width="31" height="25" rx="6"/><rect x="55" y="69" width="31" height="25" rx="6"/><rect x="96" y="69" width="31" height="25" rx="6"/></g>
      <path d="M21 77H37M21 85H30M62 77H78M62 85H71M103 77H119M103 85H112" stroke="#9674ee" stroke-width="4"/>
    </g>`,
    22: `<g>
      <g transform="matrix(1 -.16 0 1 15 28)">
        <path d="M32 58H50L52 69 64 73V77H19V73L30 69Z" fill="url(#edge)"/>
        <path d="M20 73 31 68H51L63 73Z" fill="url(#shine)"/>
        <rect x="4" y="4" width="86" height="59" rx="9" fill="url(#edge)"/>
        <rect width="86" height="59" rx="9" fill="url(#face)"/>
        <rect x="5" y="5" width="76" height="44" rx="5" fill="url(#deep)"/>
        <path d="M3 33V10Q3 2 11 2H74M36 54H48" stroke="#f7f4ff" stroke-width="2"/>
        <path d="M24 18 15 27 24 36M39 14 32 40M47 18 56 27 47 36" stroke="url(#paper)" stroke-width="5"/>
      </g>
      <g transform="matrix(1 -.14 0 1 72 55)">
        <rect x="4" y="4" width="48" height="48" rx="6" fill="url(#deep)"/>
        <rect width="48" height="22" rx="5" fill="url(#shine)"/>
        <rect y="25" width="48" height="22" rx="5" fill="url(#shine)"/>
        <path d="M7 2H40M7 27H40" stroke="white" stroke-width="1.8"/>
        <path d="M8 11H24M8 36H24" stroke="#a48be7" stroke-width="5"/>
        <g fill="#7146cb"><circle cx="38" cy="11" r="3.8"/><circle cx="38" cy="36" r="3.8"/></g>
      </g>
    </g>`,
    23: `<g>
      <g transform="rotate(-12 62 55)">
        <rect x="24" y="21" width="81" height="72" rx="10" fill="url(#edge)"/>
        <rect x="20" y="16" width="81" height="72" rx="10" fill="url(#paper)"/>
        <rect x="26" y="22" width="69" height="51" rx="6" fill="url(#face)"/>
        <circle cx="43" cy="38" r="8" fill="#fff"/>
        <path d="M26 63 44 49 65 67 76 73H33Q26 73 26 66Z" fill="#bfa2fc"/>
        <path d="M40 73 69 42Q72 39 75 42L95 62V68Q95 73 89 73Z" fill="url(#deep)"/>
        <path d="M28 37V29Q28 24 33 24H82" stroke="#faf5ff" stroke-width="2" opacity=".65"/>
        <path d="M31 80H57" stroke="#bda8ef" stroke-width="4"/>
      </g>
      <circle cx="97" cy="80" r="26" fill="url(#deep)"/>
      <circle cx="94" cy="76" r="26" fill="url(#face)"/>
      <path d="M70 76A24 24 0 0 1 109 57" stroke="#e9dcff" stroke-width="2.5"/>
      <path d="M79 74A15 15 0 0 1 107 69L107 61M107 69H99M109 78A15 15 0 0 1 81 83V91M81 83H89" stroke="white" stroke-width="5"/>
    </g>`,
    24: `<g transform="rotate(44 70 57)">
      <path d="M59 80Q56 97 70 116Q83 99 80 80Z" fill="url(#face)"/>
      <path d="M65 82Q62 92 70 105Q78 93 74 82Z" fill="white"/>
      <path d="M53 45Q26 54 33 90L54 75H86L107 90Q114 54 87 45Z" fill="url(#edge)"/>
      <path d="M51 45Q28 54 31 85L52 70H84L104 85Q107 54 85 45Z" fill="url(#face)"/>
      <path d="M48 49Q34 57 34 75M91 51Q100 60 101 72" stroke="#f4eeff" stroke-width="2"/>
      <path d="M53 69H87L83 83Q82 86 79 86H61Q58 86 57 83Z" fill="url(#edge)"/>
      <path d="M70-3Q103 27 87 76H53Q37 27 70-3Z" fill="url(#shine)"/>
      <path d="M70-3Q83 32 76 76H87Q103 27 70-3Z" fill="#9675e8" opacity=".28"/>
      <path d="M70-3Q59 7 54 22H86Q81 7 70-3Z" fill="url(#ink)"/>
      <path d="M58 20 65 9M52 36Q49 54 56 70" stroke="white" stroke-width="3" opacity=".8"/>
      <circle cx="70" cy="45" r="14" fill="url(#face)"/>
      <circle cx="70" cy="45" r="10" fill="url(#deep)"/>
      <path d="M64 45Q65 40 70 39" stroke="white" stroke-width="3.5"/>
      <path d="M70 60Q80 71 70 91Q60 71 70 60Z" fill="url(#ink)"/>
    </g>`,
    25: `<g transform="matrix(1 -.1 0 1 0 6)">
      <path d="M70 65 40 98M70 65 100 98M70 65V91" stroke="#523093" stroke-width="9"/>
      <path d="M68 63 38 96M68 63 98 96M68 63V89" stroke="#ad8af5" stroke-width="7"/>
      <rect x="28" y="25" width="88" height="56" rx="6" fill="url(#edge)"/>
      <rect x="24" y="21" width="88" height="56" rx="6" fill="url(#paper)"/>
      <rect x="20" y="14" width="102" height="13" rx="6.5" fill="url(#edge)"/>
      <rect x="17" y="11" width="102" height="13" rx="6.5" fill="url(#face)"/>
      <path d="M22 15H110" stroke="#fff" stroke-width="2.5" opacity=".8"/>
      <path d="M19 76H117" stroke="#7545cd" stroke-width="8"/>
      <path d="M19 74H116" stroke="#c7b0fc" stroke-width="4"/>
      <path d="M37 65V55H51V65ZM59 65V46H73V65ZM81 65V37H95V65Z" fill="url(#ink)"/>
      <path d="M37 45 55 35 67 37 81 29" stroke="#b69af7" stroke-width="4"/>
    </g>`,
    26: `<g transform="rotate(8 70 60)">
      <path d="M72 73V95" stroke="#5431a3" stroke-width="11"/>
      <path d="M69 74V95" stroke="#c0a1fd" stroke-width="6"/>
      <rect x="49" y="93" width="47" height="11" rx="5.5" fill="url(#edge)"/>
      <rect x="47" y="90" width="47" height="9" rx="4.5" fill="url(#face)"/>
      <path d="M41 47V51A31 31 0 0 0 103 51V47" stroke="#563198" stroke-width="9"/>
      <path d="M38 44V48A31 31 0 0 0 100 48V44" stroke="url(#shine)" stroke-width="8"/>
      <rect x="51" y="12" width="43" height="57" rx="21.5" fill="url(#edge)"/>
      <rect x="47" y="9" width="43" height="57" rx="21.5" fill="url(#face)"/>
      <path d="M51 28Q53 12 69 12M54 93H84" stroke="white" stroke-width="2.6" opacity=".8"/>
      <path d="M49 32H58M49 41H58M79 32H89M79 41H89" stroke="#7751cf" stroke-width="4"/>
      <path d="M60 53H77" stroke="#eee5ff" stroke-width="4"/>
      <path d="M26 35V55M16 41V49M112 35V55M122 41V49" stroke="#ccb6ff" stroke-width="5"/>
    </g>`,
  };
  function icon(number) {
    const scene = scenes[number];
    if (!scene) return '';
    return `<svg viewBox="0 0 140 120" fill="none" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      <ellipse cx="72" cy="100" rx="44" ry="7" fill="#5830a6" opacity=".13"/>
      <path d="M15 18Q16 25 21 26Q16 27 15 34Q14 27 9 26Q14 25 15 18ZM124 74Q125 80 130 81Q125 82 124 88Q123 82 118 81Q123 80 124 74Z" fill="#b695ff"/>
      <circle cx="116" cy="15" r="2.4" fill="#d8c6ff"/>
      ${scene.replaceAll('url(#','url(#ln-art-')}
    </svg>`;
  }
  window.LESSON_ART = {defs, icon};
})();
