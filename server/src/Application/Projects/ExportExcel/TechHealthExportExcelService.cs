using Sentinel.Application.Common;
using Sentinel.Application.Exports;
using Sentinel.Domain.Abstractions;
using Sentinel.SharedKernel.Abstractions;
using Sentinel.SharedKernel.Constants;

namespace Sentinel.Application.Projects.ExportExcel;

public class TechHealthExportExcelService(ExportService exportService, ITenantContext tenant) : IService
{
    public async Task<Result<FileDownload>> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (tenant.OrganizationId is not Guid organizationId || tenant.UserId is not Guid userId)
            return Result<FileDownload>.Unauthorized();

        ExportResult export = await exportService.ExportTechHealthExcelAsync(organizationId, userId,
            cancellationToken);

        return FileDownload.FromBytes(export.Content, ContentTypes.Excel, export.FileName);
    }
}
