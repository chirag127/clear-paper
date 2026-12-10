# >>> clear-paper >>>
# Clear Paper 0.3.0 colours for PSReadLine and $PSStyle. Generated from tokens/tokens.json by npm run build. Do not edit.
# Every colour reaches 4.5:1 or better on the Clear Paper background.
# Only options this PSReadLine and PowerShell version support are set.
if (Get-Module -ListAvailable -Name PSReadLine) {
    $cpSupported = (Get-PSReadLineOption).PSObject.Properties.Name
    $cpColors = @{
        Default = "$([char]27)[38;2;26;23;19m"
        Command = "$([char]27)[38;2;31;69;168m"
        Parameter = "$([char]27)[38;2;11;93;122m"
        String = "$([char]27)[38;2;30;107;58m"
        Comment = "$([char]27)[38;2;78;71;61m"
        Keyword = "$([char]27)[38;2;126;34;206m"
        Number = "$([char]27)[38;2;154;52;18m"
        Variable = "$([char]27)[38;2;26;23;19m"
        Operator = "$([char]27)[38;2;26;23;19m"
        Type = "$([char]27)[38;2;11;93;122m"
        Member = "$([char]27)[38;2;26;23;19m"
        Error = "$([char]27)[38;2;161;29;29m"
        Emphasis = "$([char]27)[38;2;31;69;168m"
        ContinuationPrompt = "$([char]27)[38;2;78;71;61m"
        InlinePrediction = "$([char]27)[38;2;78;71;61m"
        ListPrediction = "$([char]27)[38;2;78;71;61m"
        ListPredictionSelected = "$([char]27)[48;2;245;224;140;38;2;26;23;19m"
        ListPredictionTooltip = "$([char]27)[38;2;78;71;61m"
        Selection = "$([char]27)[48;2;245;224;140;38;2;26;23;19m"
    }
    foreach ($cpKey in @($cpColors.Keys)) {
        $cpProp = if ($cpKey -eq 'Default') { 'DefaultTokenColor' } else { "$($cpKey)Color" }
        if ($cpSupported -notcontains $cpProp) { $cpColors.Remove($cpKey) }
    }
    if ((Get-Command Set-PSReadLineOption).Parameters.ContainsKey('Colors')) { Set-PSReadLineOption -Colors $cpColors }
    Remove-Variable cpSupported, cpColors, cpKey, cpProp -ErrorAction SilentlyContinue
}
if ($PSVersionTable.PSVersion.Major -ge 7 -and $null -ne $PSStyle) {
    $cpStyle = [ordered]@{
        'Formatting.FormatAccent' = "$([char]27)[38;2;31;69;168m"
        'Formatting.TableHeader' = "$([char]27)[38;2;31;69;168m"
        'Formatting.ErrorAccent' = "$([char]27)[38;2;161;29;29m"
        'Formatting.Error' = "$([char]27)[38;2;161;29;29m"
        'Formatting.Warning' = "$([char]27)[38;2;138;74;0m"
        'Formatting.Verbose' = "$([char]27)[38;2;78;71;61m"
        'Formatting.Debug' = "$([char]27)[38;2;78;71;61m"
        'Formatting.CustomTableHeaderLabel' = "$([char]27)[38;2;78;71;61m"
        'Formatting.FeedbackName' = "$([char]27)[38;2;31;69;168m"
        'Formatting.FeedbackText' = "$([char]27)[38;2;26;23;19m"
        'Formatting.FeedbackAction' = "$([char]27)[38;2;30;107;58m"
        'Progress.Style' = "$([char]27)[38;2;31;69;168m"
        'FileInfo.Directory' = "$([char]27)[38;2;31;69;168m"
        'FileInfo.SymbolicLink' = "$([char]27)[38;2;11;93;122m"
        'FileInfo.Executable' = "$([char]27)[38;2;30;107;58m"
    }
    foreach ($cpPath in $cpStyle.Keys) {
        $cpGroup, $cpName = $cpPath.Split('.', 2)
        $cpTarget = $PSStyle.$cpGroup
        if ($null -ne $cpTarget -and $cpTarget.PSObject.Properties.Name -contains $cpName) { $cpTarget.$cpName = $cpStyle[$cpPath] }
    }
    Remove-Variable cpStyle, cpPath, cpGroup, cpName, cpTarget -ErrorAction SilentlyContinue
}
# <<< clear-paper <<<
