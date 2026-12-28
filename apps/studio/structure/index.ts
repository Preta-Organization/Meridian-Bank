import type { StructureResolver } from "sanity/structure";

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type));

/** Studio sidebar: settings first, then content grouped the way a bank's web team works. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Meridian")
    .items([
      S.listItem()
        .title("Site")
        .child(
          S.list()
            .title("Site")
            .items([
              singleton(S, "siteSettings", "Site settings"),
              singleton(S, "navigation", "Navigation (mega menu)"),
              singleton(S, "footer", "Footer"),
            ]),
        ),
      S.divider(),
      S.documentTypeListItem("page").title("Pages"),
      S.listItem()
        .title("Products")
        .child(
          S.list()
            .title("Products")
            .items(
              ["account", "deposit", "card", "loan", "investment", "insurance", "payment"].map((c) =>
                S.listItem()
                  .title(c[0].toUpperCase() + c.slice(1) + "s")
                  .id(`products-${c}`)
                  .child(S.documentList().title(c).filter('_type == "product" && category == $c').params({ c })),
              ),
            ),
        ),
      S.documentTypeListItem("rateTable").title("Rate tables"),
      S.listItem()
        .title("Campaigns")
        .id("campaigns")
        .child(
          S.list()
            .title("Campaigns")
            .items([
              S.listItem()
                .title("Running now")
                .id("campaigns-live")
                .child(S.documentList().title("Running now").filter('_type == "campaign" && startAt <= now() && endAt > now()')),
              S.listItem()
                .title("Coming up")
                .id("campaigns-next")
                .child(S.documentList().title("Coming up").filter('_type == "campaign" && startAt > now()')),
              S.listItem()
                .title("Ended")
                .id("campaigns-ended")
                .child(S.documentList().title("Ended").filter('_type == "campaign" && endAt <= now()')),
              S.divider(),
              S.documentTypeListItem("campaign").title("All campaigns"),
            ]),
        ),
      S.documentTypeListItem("persona").title("Personas"),
      S.documentTypeListItem("offer").title("Offers"),
      S.divider(),
      S.documentTypeListItem("notice").title("Notices"),
      S.documentTypeListItem("popup").title("Pop-ups"),
      S.documentTypeListItem("quickActionSet").title("Quick action sets"),
      S.documentTypeListItem("faq").title("FAQs"),
      S.documentTypeListItem("branch").title("Branches & ATMs"),
      S.divider(),
      S.documentTypeListItem("article").title("Articles"),
      S.documentTypeListItem("person").title("People"),
    ]);
