# Regional names in parts search

The library searches standard titles, common aliases, regional workshop names and small spelling variations together. It keeps the canonical title on the result. No location permission or country selection is required. Existing UK/US alternatives include bonnet/hood, boot lid/trunk lid, tyre/tire, silencer/muffler and wishbone/control arm.

Regional entries live in `lib/regional-part-names.mjs`. Each records country codes, matching catalog IDs and a source showing actual usage. Countries indicate where usage was observed; the names may also be used elsewhere. This is an initial verified vocabulary, not exhaustive coverage of local languages or every country.

| Country | Search names | Catalog result |
| --- | --- | --- |
| Nigeria | Brain box, brainbox | Engine control module |
| Nigeria | Kick starter, kickstarter | Starter motor |
| Nigeria | Top gasket, top cylinder gasket | Head gasket |
| Nigeria | Linkage, stabilizer linkage | Stabilizer link |
| India | Shocker | Shock absorber |
| India | Shocker mount | Strut top mount |
| South Africa | Globe, H7 globe and other bulb codes | Corresponding bulb models |

## Evidence and interpretation

- [Texas Diagnostics listing](https://opor.ng/en/board/m-160135/) explicitly pairs brain box with ECU.
- [AutofactorNG starter listing](https://autofactorng.com/product/spare-parts/genuine-kick-starter-motor-28100-20020) uses kick starter motor for an electrical engine starter. This alias applies within this car catalog, not to motorcycle kick mechanisms.
- [Nigerian head-gasket listings](https://jiji.ng/car-parts-and-accessories/cylinder-head-gasket) use top gasket and top cylinder gasket for head gaskets.
- [MyParts Nigeria linkage category](https://mypartsng.com/product-category/replacement-parts/suspension/linkage/) lists stabilizer links. Bare linkage is broad; search offers a candidate rather than establishing an exact diagnosis. Other catalog matches remain eligible.
- [Parts Big Boss](https://www.partsbigboss.in/shocker-absorber-assembly-winger-front-complete-lhs-gabriel.html) uses shocker absorber. [GoMechanic](https://gomechanic.in/una/front-shocker-mount-replacement/mg) uses shocker mount. The mount and damper retain separate search targets.
- [Caelex automotive globes](https://caelex.co.za/product-category/globes/) identifies bulbs by type and fitting. Generic globe finds bulb candidates; a code such as H7 narrows the result. It does not match whole headlight assemblies.

Add only names with evidence of the intended meaning. Avoid mapping vague slang to an unrelated model simply to produce a result. Search names do not imply vehicle compatibility. Tests cover aliases, ranking, category filters, valid catalog IDs and important distinctions.
