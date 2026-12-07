using System.Globalization;
using System.Text.RegularExpressions;
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;

namespace GenericApp.API.Helpers
{
    internal static class PdfTextIndent
    {
        public static IContainer Apply(IContainer container, AngleSharp.Dom.IElement element)
        {
            var style = element.GetAttribute("style") ?? string.Empty;
            var match = Regex.Match(style, @"(?:^|;)\s*margin-left\s*:\s*(\d+(?:\.\d+)?)px\s*(?:;|$)", RegexOptions.IgnoreCase);
            if (!match.Success || !float.TryParse(match.Groups[1].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var pixels))
                return container;

            return container.PaddingLeft(Math.Min(pixels, 80) * 0.75f);
        }
    }
}
