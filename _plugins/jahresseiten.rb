# Erzeugt für jedes Jahr, in dem es Projekte gibt, automatisch eine Übersichtsseite
# unter /projekte/<jahr>/ und stellt die Jahre als site.data.jahre bereit
# (neuestes zuerst, je mit "jahr" und "projekte").
module Jahresseiten
  class Seite < Jekyll::PageWithoutAFile
    def initialize(site, jahr)
      super(site, site.source, "projekte/#{jahr}", "index.html")
      data.merge!(
        "layout" => "jahr",
        "bereich" => "projekte",
        "title" => "Projekte #{jahr}",
        "jahr" => jahr,
        "beschreibung" => "Alle Foto- und Videoprojekte von #{site.data.dig('settings', 'name')} aus dem Jahr #{jahr}."
      )
      self.content = ""
    end
  end

  class Generator < Jekyll::Generator
    def generate(site)
      nach_jahr = site.collections["projekte"].docs.group_by { |p| p.date.year }
      site.data["jahre"] = nach_jahr.sort.reverse.map do |jahr, projekte|
        { "jahr" => jahr, "projekte" => projekte.sort_by(&:date).reverse }
      end
      nach_jahr.each_key { |jahr| site.pages << Seite.new(site, jahr) }
    end
  end
end
