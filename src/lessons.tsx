import type { ReactNode } from 'react'

// A single check the coach runs against your typed test. Lenient on purpose —
// it looks for the SHAPE of a good test, not exact syntax, and every failing
// check comes with a hint. The checklist itself is the teaching.
export interface Check {
  label: string
  hint: string
  test: (code: string) => boolean
}

export interface Lesson {
  id: string
  title: string
  concept: { heading: string; body: ReactNode }
  spec: ReactNode
  starter: string
  checks: Check[]
  model: string
  modelWhy: ReactNode
}

const has = (re: RegExp) => (code: string) => re.test(code)
const countOf = (re: RegExp, n: number) => (code: string) => (code.match(re) ?? []).length >= n

export const lessons: Lesson[] = [
  {
    id: 'l1-empty',
    title: 'Lesson 1 · The empty state',
    concept: {
      heading: 'Think behavior, not implementation',
      body: (
        <>
          A test asks what a method should <em>do</em> from the outside — not <em>how</em> it does
          it. Don't picture the code. List the promises the method makes to its callers; each
          promise is a test. The first promise of <code>GetAllCountries</code>: when no countries
          exist, it returns an empty list (never null).
        </>
      ),
    },
    spec: (
      <>
        <p>
          <strong>Method under test:</strong> <code>List&lt;Country&gt; GetAllCountries()</code> on{' '}
          <code>ICountriesService</code>.
        </p>
        <p>
          <strong>Behavior to test:</strong> when no countries have been added, it returns an{' '}
          <strong>empty list</strong>.
        </p>
        <p>
          The service is created for you as <code>_service</code>, and it starts empty. Write one
          test for this behavior.
        </p>
      </>
    ),
    starter: `public class CountriesServiceTest
{
    private readonly ICountriesService _service = new CountriesService();

    // Write your test method below.

}`,
    checks: [
      { label: 'Marked with [Fact]', hint: 'Add [Fact] above the method so the test runner finds it.', test: has(/\[\s*Fact\s*\]/) },
      { label: 'Named GetAllCountries_Scenario_Result', hint: 'Name it like a sentence: GetAllCountries_NoCountriesAdded_ReturnsEmptyList.', test: has(/GetAllCountries_[A-Za-z0-9]+_[A-Za-z0-9]+\s*\(/) },
      { label: 'A public void test method', hint: 'A test is a public void method with no parameters.', test: has(/public\s+void\s+GetAllCountries_[A-Za-z0-9_]+\s*\(\s*\)/) },
      { label: 'Act: calls _service.GetAllCountries()', hint: 'Call the method under test and capture the result.', test: has(/_service\s*\.\s*GetAllCountries\s*\(\s*\)/) },
      { label: 'Assert: the list is empty', hint: 'Use Assert.Empty(result) — it also fails if the result is null.', test: has(/Assert\s*\.\s*Empty\s*\(/) },
    ],
    model: `[Fact]
public void GetAllCountries_NoCountriesAdded_ReturnsEmptyList()
{
    // Arrange — nothing to set up; the service starts empty

    // Act
    List<Country> countries = _service.GetAllCountries();

    // Assert
    Assert.Empty(countries);
}`,
    modelWhy: (
      <>
        Read the name aloud: "GetAllCountries, when no countries added, returns an empty list."
        That's the contract as a sentence. There's nothing to <strong>Arrange</strong>.{' '}
        <strong>Act</strong> calls the method once and captures the result. <strong>Assert.Empty</strong>{' '}
        checks it has zero items — and it throws if the result is null, so it also proves "never
        null." You wrote this <em>before</em> the method does anything real: that's the "test first."
      </>
    ),
  },
  {
    id: 'l2-happy',
    title: 'Lesson 2 · The happy path',
    concept: {
      heading: 'The three-state checklist',
      body: (
        <>
          For almost any method, ask three questions: (1) the empty/zero state, (2) the happy path
          (normal input), (3) the error state. You did the empty state. Now the happy path for{' '}
          <code>GetAllCountries</code>: when countries exist, it returns them all. An empty list
          isn't a failure — both are valid scenarios with valid expected results.
        </>
      ),
    },
    spec: (
      <>
        <p>
          <strong>Behavior to test:</strong> when two countries have been added, GetAllCountries
          returns <strong>both</strong>.
        </p>
        <p>
          Add a country with:
          <br />
          <code>_service.AddCountry(new CountryAddRequest {'{'} CountryName = "USA" {'}'});</code>
        </p>
        <p>Write a test that adds two countries, then checks the count.</p>
      </>
    ),
    starter: `public class CountriesServiceTest
{
    private readonly ICountriesService _service = new CountriesService();

    // Write your test method below.

}`,
    checks: [
      { label: 'Marked with [Fact]', hint: 'Every test needs the [Fact] attribute.', test: has(/\[\s*Fact\s*\]/) },
      { label: 'Named GetAllCountries_Scenario_Result', hint: 'e.g. GetAllCountries_TwoCountriesAdded_ReturnsBoth.', test: has(/GetAllCountries_[A-Za-z0-9]+_[A-Za-z0-9]+\s*\(/) },
      { label: 'Arrange: adds two countries', hint: 'Call _service.AddCountry(...) twice to set up the scenario.', test: countOf(/AddCountry\s*\(/g, 2) },
      { label: 'Act: calls _service.GetAllCountries()', hint: 'Read the countries back after arranging.', test: has(/_service\s*\.\s*GetAllCountries\s*\(\s*\)/) },
      { label: 'Assert: exactly two returned', hint: 'Assert.Equal(2, countries.Count) — expected value first.', test: has(/Assert\s*\.\s*Equal\s*\(\s*2\b/) },
    ],
    model: `[Fact]
public void GetAllCountries_TwoCountriesAdded_ReturnsBoth()
{
    // Arrange
    _service.AddCountry(new CountryAddRequest { CountryName = "USA" });
    _service.AddCountry(new CountryAddRequest { CountryName = "Canada" });

    // Act
    List<Country> countries = _service.GetAllCountries();

    // Assert
    Assert.Equal(2, countries.Count);
}`,
    modelWhy: (
      <>
        <strong>Arrange</strong> sets up the world by adding two countries; <strong>Act</strong> reads
        them back; <strong>Assert.Equal(2, countries.Count)</strong> checks the promise "returns them
        all." Watch the argument order — <code>Assert.Equal(expected, actual)</code>, expected first.
        You'd naturally write more later (are the <em>right</em> two returned?), but a count is the
        simplest first assertion.
      </>
    ),
  },
  {
    id: 'l3-throws',
    title: 'Lesson 3 · The error state',
    concept: {
      heading: 'Testing what should go wrong',
      body: (
        <>
          A method's contract includes how it <em>rejects</em> bad input. <code>AddCountry</code>'s
          promise: if you pass null, it throws <code>ArgumentNullException</code>. You assert an
          exception with <code>Assert.Throws&lt;T&gt;</code>, wrapping the call in a lambda{' '}
          <code>() =&gt; ...</code> so the test can run it and catch the throw.
        </>
      ),
    },
    spec: (
      <>
        <p>
          <strong>Method under test:</strong>{' '}
          <code>CountryResponse AddCountry(CountryAddRequest? request)</code>.
        </p>
        <p>
          <strong>Behavior to test:</strong> when <code>request</code> is <strong>null</strong>, it
          throws <code>ArgumentNullException</code>.
        </p>
      </>
    ),
    starter: `public class CountriesServiceTest
{
    private readonly ICountriesService _service = new CountriesService();

    // Write your test method below.

}`,
    checks: [
      { label: 'Marked with [Fact]', hint: 'Add the [Fact] attribute.', test: has(/\[\s*Fact\s*\]/) },
      { label: 'Named AddCountry_Scenario_Result', hint: 'e.g. AddCountry_NullRequest_ThrowsArgumentNullException.', test: has(/AddCountry_[A-Za-z0-9]+_[A-Za-z0-9]+\s*\(/) },
      { label: 'Assert: throws ArgumentNullException', hint: 'Use Assert.Throws<ArgumentNullException>(...).', test: has(/Assert\s*\.\s*Throws\s*<\s*ArgumentNullException\s*>/) },
      { label: 'Wrapped in a () => lambda', hint: 'Assert.Throws needs the call wrapped so it can run and catch it: () => ...', test: has(/\(\s*\)\s*=>/) },
      { label: 'The lambda calls AddCountry(null)', hint: 'Inside the lambda: _service.AddCountry(null).', test: has(/AddCountry\s*\(\s*null\s*\)/) },
    ],
    model: `[Fact]
public void AddCountry_NullRequest_ThrowsArgumentNullException()
{
    // Act & Assert
    Assert.Throws<ArgumentNullException>(() => _service.AddCountry(null));
}`,
    modelWhy: (
      <>
        For exception tests, <strong>Act</strong> and <strong>Assert</strong> merge:{' '}
        <code>Assert.Throws&lt;T&gt;</code> runs the code and passes only if it throws T. The call
        must be wrapped in a lambda — <code>() =&gt; _service.AddCountry(null)</code> — so
        Assert.Throws can execute it and catch the exception. (Call it directly and the exception
        blows up the test instead of being caught.) The name states the contract exactly.
      </>
    ),
  },
  {
    id: 'l4-returns',
    title: 'Lesson 4 · Asserting on the result',
    concept: {
      heading: 'What guarantees does the method make?',
      body: (
        <>
          Beyond "it didn't throw," a method promises something about what it <em>returns</em>.{' '}
          <code>AddCountry</code>'s happy path: given a valid request, it returns a{' '}
          <code>CountryResponse</code> whose <code>CountryId</code> (a Guid) is a real, non-empty
          value. Pick an assertion that pins that promise down.
        </>
      ),
    },
    spec: (
      <>
        <p>
          <strong>Behavior to test:</strong> given a valid request, <code>AddCountry</code> returns a
          response whose <code>CountryId</code> is <strong>not</strong> <code>Guid.Empty</code> (a
          real generated id).
        </p>
        <p>
          A valid request: <code>new CountryAddRequest {'{'} CountryName = "Japan" {'}'}</code>. The
          response has a <code>.CountryId</code> property of type <code>Guid</code>.
        </p>
      </>
    ),
    starter: `public class CountriesServiceTest
{
    private readonly ICountriesService _service = new CountriesService();

    // Write your test method below.

}`,
    checks: [
      { label: 'Marked with [Fact]', hint: 'Add the [Fact] attribute.', test: has(/\[\s*Fact\s*\]/) },
      { label: 'Named AddCountry_Scenario_Result', hint: 'e.g. AddCountry_ValidRequest_ReturnsResponseWithNewId.', test: has(/AddCountry_[A-Za-z0-9]+_[A-Za-z0-9]+\s*\(/) },
      { label: 'Act: calls AddCountry with a valid request', hint: 'Call _service.AddCountry(new CountryAddRequest { CountryName = "Japan" }).', test: (c) => /_service\s*\.\s*AddCountry\s*\(/.test(c) && !/AddCountry\s*\(\s*null\s*\)/.test(c) },
      { label: 'Assert: checks the returned CountryId', hint: 'Assert on response.CountryId.', test: has(/CountryId/) },
      { label: 'Assert: the id is a real value', hint: 'Assert.NotEqual(Guid.Empty, response.CountryId) proves an id was generated.', test: has(/Assert\s*\.\s*(NotEqual\s*\(\s*Guid\s*\.\s*Empty|NotNull|True)/) },
    ],
    model: `[Fact]
public void AddCountry_ValidRequest_ReturnsResponseWithNewId()
{
    // Arrange
    CountryAddRequest request = new() { CountryName = "Japan" };

    // Act
    CountryResponse response = _service.AddCountry(request);

    // Assert
    Assert.NotEqual(Guid.Empty, response.CountryId);
}`,
    modelWhy: (
      <>
        The promise is "a valid request gets back a response with a real id."{' '}
        <code>Assert.NotEqual(Guid.Empty, response.CountryId)</code> checks exactly that — the
        service generated a new Guid rather than leaving it default. (<code>Assert.NotNull(response)</code>{' '}
        is weaker: it proves you got <em>something</em> back, not that the id was set.) You captured
        the return value in Act and asserted on it in Assert — the everyday rhythm of a return-value
        test.
      </>
    ),
  },
  {
    id: 'l5-duplicate',
    title: 'Lesson 5 · Now on your own',
    concept: {
      heading: 'Run the checklist yourself',
      body: (
        <>
          You've seen the empty, happy, and error states, plus return-value and exception asserts.
          Here's one with less hand-holding. Business rule: country names must be unique — so{' '}
          <code>AddCountry</code>'s other error case is a duplicate name. Name it, arrange the
          duplicate, and assert the throw.
        </>
      ),
    },
    spec: (
      <>
        <p>
          <strong>Behavior to test:</strong> when a country with the same name has already been
          added, calling <code>AddCountry</code> again with that name throws{' '}
          <code>ArgumentException</code>.
        </p>
        <p>Write the whole test from scratch.</p>
      </>
    ),
    starter: `public class CountriesServiceTest
{
    private readonly ICountriesService _service = new CountriesService();


}`,
    checks: [
      { label: 'Marked with [Fact]', hint: 'Add the [Fact] attribute.', test: has(/\[\s*Fact\s*\]/) },
      { label: 'Named AddCountry_Scenario_Result', hint: 'e.g. AddCountry_DuplicateName_ThrowsArgumentException.', test: has(/AddCountry_[A-Za-z0-9]+_[A-Za-z0-9]+\s*\(/) },
      { label: 'Arrange: adds the country once first', hint: 'Add the country, then try to add it again with the same name — two AddCountry calls.', test: countOf(/AddCountry\s*\(/g, 2) },
      { label: 'Assert: throws ArgumentException', hint: 'Assert.Throws<ArgumentException>(() => ...).', test: has(/Assert\s*\.\s*Throws\s*<\s*ArgumentException\s*>/) },
      { label: 'Wrapped in a () => lambda', hint: 'The second add goes inside the lambda: () => _service.AddCountry(...).', test: has(/\(\s*\)\s*=>/) },
    ],
    model: `[Fact]
public void AddCountry_DuplicateName_ThrowsArgumentException()
{
    // Arrange
    _service.AddCountry(new CountryAddRequest { CountryName = "USA" });

    // Act & Assert
    Assert.Throws<ArgumentException>(() =>
        _service.AddCountry(new CountryAddRequest { CountryName = "USA" }));
}`,
    modelWhy: (
      <>
        Same shape as the null test, but the <strong>Arrange</strong> matters: you add "USA" first so
        the second add is a genuine duplicate. This is a <em>business rule</em> (names are unique) —
        exactly the kind of logic worth a test under risk-based prioritization: critical rules get
        covered, trivial getters don't. You just wrote a full test from a one-line behavior
        description. That's the muscle.
      </>
    ),
  },
]
