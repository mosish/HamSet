# English edition roadmap

Status: bilingual device preview in build 26. Persian remains the default. The language switch on the welcome screen or main header stores a browser preference and reloads the application. Finish unsaved edits first. The same account, workout records and stable catalog IDs are used in both languages.

The Vite preprocessor localizes source strings and accessible labels using a paired Persian and English dictionary. It rejects missing Persian string literals in processed modules. Verify composed sentences separately. English uses Latin digits, LTR layout and the same Persian calendar boundaries. Exercise search retains both names. The 73 native exercises include their English source steps. Extended exercises use English overviews with the original Persian steps available on demand. These are not reviewed line-by-line translations.

Open release work includes bilingual validation of each exercise, typed message IDs, grammatical plurals, full export and installation localization, independent unit and calendar preferences, in-session switching without reload and real-device accessibility testing. The preview is for testing only.

## Release checklist

1. Inventory all visible strings and accessible names in onboarding, settings, calendars, programs, sessions, reports, downloads, account conflicts and installation. Add typed message IDs with plural forms and parameterized units. Require equivalent keys in fa and en in CI.
2. Store the language choice locally and ship both dictionaries in the offline shell. Update document lang and dir at runtime. Use logical CSS margins and directional navigation icons. Preserve anatomy laterality, chart chronology and playback controls. Isolate mixed-script exercise names.
3. Translate each exercise by stable catalog ID, including steps, loading cues, equipment, safety constraints, alternatives and primary and secondary muscles. Review the 1,156 entries with a bilingual exercise professional. Keep aliases searchable in both languages and block release for missing instructions.
4. Format numbers, weekdays, reports, dates and durations with Intl. Offer independent calendar and unit choices. Preserve local ISO day keys, week boundaries, kilograms and seconds in storage. Avoid rounding drift on display conversions. Never translate user notes or rewrite prior logs.
5. Test language switching during active sets, offline restarts, restore and account conflicts. Compare identical inputs across languages for IDs, sets, equipment and dates. Verify RTL and LTR layouts at 320px and on real iOS and Android devices, screen readers, large text, PWA shortcuts, error states and exports.
6. Enable English on the test site after content sign-off, complete coverage and storage parity. Keep Persian available immediately and roll back the language selector independently of data.

## Device test 27

The library now has one search scope. English guides use explicit technique exceptions, native instructions or pattern summaries with equipment, stance and grip cues. Preserve source steps for comparison. Review cue accuracy and left/right semantics individually before marking translation complete.

## Device test 29

All 108 promoted movements now have dedicated English and Persian steps. Check the English guide, equipment and muscle labels in tests/language.cjs. The larger legacy library still includes pattern-based summaries.
