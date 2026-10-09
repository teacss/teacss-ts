import { PropertyIntro } from "@teacss/storybooks/standard/DemoCanvas";
import { assets, categories, categoryTotals, directionText, occupancy, occupancyScale, statusColors, totalArea } from "../data/portfolio";

const SECTION = "d:grid gap:3 border-u-width:1 border-color:neutral-500 p-u:6";
const TITLE = "heading-3x font-weight:6x";
const NUMBER = "font-variant-numeric:tabular-nums text-align:end";

export function ReportPage() {
  const kpis = [
    { label: "Assets", value: String(assets.length), delta: "+1 asset", direction: "up" as const },
    { label: "Total area · m²", value: totalArea.toLocaleString("en-US"), delta: "+4.8%", direction: "up" as const },
    { label: "Occupancy", value: `${occupancy.toFixed(1)}%`, delta: "−1.2 pp", direction: "down" as const },
  ];
  return (
    <section className="d:grid gap:5 w:100% min-w:0">
      <PropertyIntro
        title="report"
        intro={
          <>
            A formal report shares the workbench's data, category dictionary and measurement scales. It follows global appearance and typography, labels every chart directly, and keeps controls outside the report. Text and marks follow the{" "}
            <a href="https://www.w3.org/TR/WCAG22/#use-of-color" target="_blank" rel="noreferrer">
              W3C guidance on color and meaning
            </a>
            .
          </>
        }
      />
      <article lang="zh-CN" className="d:grid gap:6 w:100% min-w:0 max-w:5c m-x:auto p:6 bg-color:neutral-100 text-color:neutral-950" data-report="">
        <header className="d:grid gap:3">
          <p className="text-caption text-color:neutral-900">PORTFOLIO · 2026 Q3</p>
          <h2 className="heading-5x font-weight:6x">资产组合季度报告</h2>
          <div className="prose-hans" data-report-summary="">
            <p>
              本季度组合涵盖五项资产，总面积 {totalArea.toLocaleString("en-US")} 平方米，按面积加权出租率为 {occupancy.toFixed(1)}%。物流资产仍有空置面积；苏州资产进入续约期，杭州办公资产等待审核。类别、出租率与方向沿用工作台的同一份数据和字典。
            </p>
            <p>报告保留状态文字和数字单位。模式与字体跟随全局设置，图表直接标注类别和数值，方便离开工作台后阅读。</p>
          </div>
        </header>

        <section className={SECTION} aria-label="Key figures">
          <h3 className={TITLE}>组合概览</h3>
          <dl className="d:grid gap:4 grid-columns:[repeat(auto-fit,minmax(160px,1fr))]">
            {kpis.map((kpi) => (
              <div key={kpi.label} className="d:grid gap:1" data-report-kpi="">
                <dt className="text-caption text-color:neutral-900">{kpi.label}</dt>
                <dd className="heading-6x font-weight:6x font-variant-numeric:tabular-nums">{kpi.value}</dd>
                <dd className={`text-caption ${directionText[kpi.direction]}`} data-meaning={`${kpi.direction}-900`}>
                  {kpi.delta} <span className="text-color:neutral-900">较上季度（示例）</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={SECTION} aria-labelledby="report-assets">
          <h3 id="report-assets" className={TITLE}>
            资产明细
          </h3>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the named scroll region must be keyboard reachable when the table overflows. */}
          <section className="overflow-x:auto rd:4x outline-offset:3 outline-color:focused-900@focus-visible" aria-label="Asset details" tabIndex={0}>
            <table className="table border-color:neutral-500@[:where(&)_:is(th,td)]" data-report-table="">
              <caption className="text-caption text-align:start text-color:neutral-900 p-n:2">同一组资产；面积、收益率和出租率的单位列在表头。</caption>
              <thead>
                <tr className="table-row bg-color:neutral-150 text-color:neutral-900">
                  <th scope="col">Asset</th>
                  <th scope="col">City</th>
                  <th scope="col">Category</th>
                  <th scope="col" className="table-numeric">
                    Area m²
                  </th>
                  <th scope="col" className="table-numeric">
                    Yield %
                  </th>
                  <th scope="col" className="table-numeric">
                    Occupancy %
                  </th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {assets.map((asset) => {
                  const category = categories.find((item) => item.id === asset.category)!;
                  return (
                    <tr key={asset.asset} className="table-row" lang={asset.lang ?? "en"}>
                      <th scope="row" className="font-weight:4x text-align:start">
                        {asset.asset}
                      </th>
                      <td className="text-color:neutral-900">{asset.city}</td>
                      <td>
                        <span className="d:inline-flex ali:center gap:2">
                          <span className={`status ${category.color}`} aria-hidden="true" data-meaning={`${category.id}-900`} />
                          {category.label}
                        </span>
                      </td>
                      <td className="table-numeric">{asset.area.toLocaleString("en-US")}</td>
                      <td className="table-numeric">{asset.yield.replace("%", "")}</td>
                      <td className="table-numeric">{asset.occupancy}</td>
                      <td>
                        <span className={`badge border-color:transparent ${statusColors[asset.status]}`}>{asset.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </section>

        <section className={SECTION} aria-labelledby="report-categories">
          <h3 id="report-categories" className={TITLE}>
            按类别分布
          </h3>
          <figure className="d:grid gap:3 rd:4x" data-report-chart="">
            <figcaption className="text-caption text-color:neutral-900">各类别总面积 · m²，按字典顺序排列。</figcaption>
            {categoryTotals.map((category) => (
              <div key={category.id} className="d:grid gap:1">
                <div className="d:flex juc:space-between gap:3 text-control">
                  <span>{category.label}</span>
                  <span className={NUMBER}>{category.area.toLocaleString("en-US")} m²</span>
                </div>
                <div className="h:3 bg-color:neutral-150">
                  <div aria-hidden="true" className={`h:100% ${category.color}`} style={{ width: `${(category.area / totalArea) * 100}%` }} data-meaning={`${category.id}-900`} />
                </div>
              </div>
            ))}
          </figure>
        </section>

        <section className={SECTION} aria-labelledby="report-occupancy">
          <h3 id="report-occupancy" className={TITLE}>
            出租率顺序阶
          </h3>
          <figure className="d:grid gap:3 rd:4x" data-report-scale="">
            <figcaption className="text-caption text-color:neutral-900">同一出租率字典从低到高；深浅表达数量，不表示成功或失败。</figcaption>
            <div className="d:grid gap:2 grid-columns:[repeat(5,minmax(0,1fr))]">
              {occupancyScale.map((color, index) => (
                <div key={color} className="d:grid gap:1">
                  <span aria-hidden="true" className={`h:6 ${color}`} data-meaning={color.slice("bg-color:".length)} />
                  <span className="text-caption font-variant-numeric:tabular-nums">
                    {index * 20}–{(index + 1) * 20}%
                  </span>
                </div>
              ))}
            </div>
          </figure>
        </section>
        <footer className="text-caption text-color:neutral-900">教学示例 · 共用 portfolio 数据 · 不含打印或导出规则</footer>
      </article>
    </section>
  );
}
