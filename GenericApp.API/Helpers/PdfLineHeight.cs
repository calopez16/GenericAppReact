using System.Globalization;
using System.Text.RegularExpressions;
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;

namespace GenericApp.API.Helpers
{
    internal static class PdfLineHeight
    {
        public static IContainer Apply(IContainer container, AngleSharp.Dom.IElement element)
        {
            var style = element.GetAttribute("style") ?? string.Empty;
            var match = Regex.Match(style, @"(?:^|;)\s*line-height\s*:\s*((?:\d+(?:\.\d+)?|\.\d+))\s*(?:;|$)", RegexOptions.IgnoreCase);
            if (!match.Success || !float.TryParse(match.Groups[1].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var lineHeight) || lineHeight < 0.75f || lineHeight > 3f)
                return container;

            return container.DefaultTextStyle(text => text.LineHeight(lineHeight));
        }
    }
}
