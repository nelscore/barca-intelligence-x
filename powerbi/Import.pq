(path as text) as table =>
let
  Source = Csv.Document(File.Contents(path), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
  Headers = Table.PromoteHeaders(Source,[PromoteAllScalars=true]),
  Typed = Table.TransformColumnTypes(Headers,{{"season", Int64.Type},{"venue", Int64.Type},{"played",type date},{"points",Int64.Type},{"gf",Int64.Type},{"ga",Int64.Type},{"match_id", Int64.Type}})
in Typed
